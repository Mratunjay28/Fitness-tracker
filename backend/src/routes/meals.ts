import { Router, type IRouter } from "express";
import { eq, gte, lt, sql } from "drizzle-orm";
import { db, mealsTable } from "@workspace/db";
import {
  GetMealsQueryParams,
  GetMealsResponse,
  CreateMealBody,
  GetMealsResponseItem,
  UpdateMealParams,
  UpdateMealBody,
  UpdateMealResponse,
  DeleteMealParams,
  GetTodayNutritionResponse,
  GetWeeklyNutritionResponse,
  LookupNutritionBody,
  LookupNutritionResponse,
} from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

router.get("/meals", async (req, res): Promise<void> => {
  const query = GetMealsQueryParams.safeParse(req.query);
  let rows;
  if (query.success && query.data.date) {
    const day = new Date(query.data.date);
    const nextDay = new Date(day);
    nextDay.setDate(nextDay.getDate() + 1);
    rows = await db
      .select()
      .from(mealsTable)
      .where(
        sql`${mealsTable.loggedAt} >= ${day.toISOString()} AND ${mealsTable.loggedAt} < ${nextDay.toISOString()}`
      )
      .orderBy(mealsTable.loggedAt);
  } else {
    rows = await db.select().from(mealsTable).orderBy(mealsTable.loggedAt);
  }
  res.json(GetMealsResponse.parse(rows.map((r) => ({ ...r, loggedAt: r.loggedAt.toISOString() }))));
});

router.post("/meals/lookup-nutrition", async (req, res): Promise<void> => {
  const parsed = LookupNutritionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { name, servingSize } = parsed.data;

  const prompt = `You are a professional nutritionist. Analyze the nutritional content of the following food/meal and return ONLY a valid JSON object.

Food: "${name}"${servingSize ? `\nServing size: ${servingSize}` : ""}

Return EXACTLY this JSON structure with no extra text:
{
  "name": "descriptive name of the food",
  "servingSize": "serving size description",
  "calories": <integer>,
  "proteinG": <number with 1 decimal>,
  "carbsG": <number with 1 decimal>,
  "fatG": <number with 1 decimal>,
  "fiberG": <number with 1 decimal>,
  "sugarG": <number with 1 decimal>,
  "sodiumMg": <number with 0 decimals>,
  "cholesterolMg": <number with 0 decimals>,
  "vitaminCMg": <number with 1 decimal>,
  "ironMg": <number with 1 decimal>,
  "calciumMg": <number with 0 decimals>,
  "potassiumMg": <number with 0 decimals>,
  "confidence": "high" | "medium" | "low"
}

Rules:
- Use standard food database values (USDA if possible)
- If the food is a common dish (e.g. "chicken biryani"), assume a typical restaurant serving (~350-500g)
- confidence: "high" for well-known foods, "medium" for dishes with varying recipes, "low" for vague descriptions
- All values must be numbers, never null or undefined`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
    temperature: 0.1,
  });

  const content = completion.choices[0]?.message?.content ?? "{}";
  const data = JSON.parse(content);
  res.json(LookupNutritionResponse.parse(data));
});

router.post("/meals", async (req, res): Promise<void> => {
  const parsed = CreateMealBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const data = parsed.data;
  const [meal] = await db
    .insert(mealsTable)
    .values({
      name: data.name,
      calories: data.calories,
      proteinG: data.proteinG ?? null,
      carbsG: data.carbsG ?? null,
      fatG: data.fatG ?? null,
      fiberG: data.fiberG ?? null,
      sugarG: data.sugarG ?? null,
      sodiumMg: data.sodiumMg ?? null,
      cholesterolMg: data.cholesterolMg ?? null,
      vitaminCMg: data.vitaminCMg ?? null,
      ironMg: data.ironMg ?? null,
      calciumMg: data.calciumMg ?? null,
      potassiumMg: data.potassiumMg ?? null,
      mealType: data.mealType,
      loggedAt: data.loggedAt ? new Date(data.loggedAt) : new Date(),
    })
    .returning();
  res.status(201).json(GetMealsResponseItem.parse({ ...meal, loggedAt: meal.loggedAt.toISOString() }));
});

router.patch("/meals/:id", async (req, res): Promise<void> => {
  const params = UpdateMealParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateMealBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [meal] = await db
    .update(mealsTable)
    .set(parsed.data)
    .where(eq(mealsTable.id, params.data.id))
    .returning();
  if (!meal) {
    res.status(404).json({ error: "Meal not found" });
    return;
  }
  res.json(UpdateMealResponse.parse({ ...meal, loggedAt: meal.loggedAt.toISOString() }));
});

router.delete("/meals/:id", async (req, res): Promise<void> => {
  const params = DeleteMealParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [meal] = await db
    .delete(mealsTable)
    .where(eq(mealsTable.id, params.data.id))
    .returning();
  if (!meal) {
    res.status(404).json({ error: "Meal not found" });
    return;
  }
  res.sendStatus(204);
});

router.get("/meals/nutrition/today", async (req, res): Promise<void> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const rows = await db
    .select()
    .from(mealsTable)
    .where(
      sql`${mealsTable.loggedAt} >= ${today.toISOString()} AND ${mealsTable.loggedAt} < ${tomorrow.toISOString()}`
    );

  const summary = rows.reduce(
    (acc, m) => ({
      calories: acc.calories + (m.calories ?? 0),
      proteinG: acc.proteinG + (m.proteinG ?? 0),
      carbsG: acc.carbsG + (m.carbsG ?? 0),
      fatG: acc.fatG + (m.fatG ?? 0),
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );

  res.json(GetTodayNutritionResponse.parse(summary));
});

router.get("/meals/nutrition/weekly", async (req, res): Promise<void> => {
  const result = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - i);
    const nextDay = new Date(day);
    nextDay.setDate(nextDay.getDate() + 1);

    const rows = await db
      .select()
      .from(mealsTable)
      .where(
        sql`${mealsTable.loggedAt} >= ${day.toISOString()} AND ${mealsTable.loggedAt} < ${nextDay.toISOString()}`
      );

    const totals = rows.reduce(
      (acc, m) => ({
        calories: acc.calories + (m.calories ?? 0),
        proteinG: acc.proteinG + (m.proteinG ?? 0),
        carbsG: acc.carbsG + (m.carbsG ?? 0),
        fatG: acc.fatG + (m.fatG ?? 0),
      }),
      { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
    );

    result.push({
      date: day.toISOString().split("T")[0],
      ...totals,
    });
  }
  res.json(GetWeeklyNutritionResponse.parse(result));
});

export default router;
