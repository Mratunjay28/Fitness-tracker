import { Router, type IRouter } from "express";
import { db, profileTable, mealsTable, workoutsTable, weightLogsTable } from "@workspace/db";
import { sql } from "drizzle-orm";
import { GetAiRecommendationsResponse, GetAiMealSuggestionsResponse } from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

router.get("/ai/recommendations", async (req, res): Promise<void> => {
  const profiles = await db.select().from(profileTable).limit(1);
  const profile = profiles[0];

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [todayMeals, recentWorkouts, latestWeight] = await Promise.all([
    db.select().from(mealsTable).where(
      sql`${mealsTable.loggedAt} >= ${today.toISOString()} AND ${mealsTable.loggedAt} < ${tomorrow.toISOString()}`
    ),
    db.select().from(workoutsTable).orderBy(sql`${workoutsTable.loggedAt} DESC`).limit(5),
    db.select().from(weightLogsTable).orderBy(sql`${weightLogsTable.loggedAt} DESC`).limit(1),
  ]);

  const currentWeight = latestWeight[0]?.weightKg ?? profile?.currentWeightKg ?? 75;
  const goalWeight = profile?.goalWeightKg ?? 70;
  const goal = profile?.fitnessGoal ?? "maintain";
  const caloriesConsumedToday = todayMeals.reduce((acc, m) => acc + (m.calories ?? 0), 0);

  const prompt = `You are an elite AI fitness coach. Based on this user's data, provide personalized recommendations.

User Profile:
- Current weight: ${currentWeight}kg, Goal weight: ${goalWeight}kg
- Fitness goal: ${goal}
- Calorie goal: ${profile?.calorieGoal ?? 2000} kcal/day
- Height: ${profile?.heightCm ?? 175}cm, Age: ${profile?.age ?? 30}
- Calories consumed today: ${caloriesConsumedToday} kcal
- Recent workouts: ${recentWorkouts.length} in last 5 sessions

Respond in JSON format:
{
  "dailyCalorieTarget": <number>,
  "tips": [<3-4 specific actionable tips as strings>],
  "workoutPlan": [<3-4 specific workout recommendations as strings>],
  "motivationalMessage": "<one powerful motivational sentence>"
}`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(content);

    res.json(
      GetAiRecommendationsResponse.parse({
        dailyCalorieTarget: parsed.dailyCalorieTarget ?? profile?.calorieGoal ?? 2000,
        tips: parsed.tips ?? ["Stay hydrated throughout the day", "Prioritize protein intake"],
        workoutPlan: parsed.workoutPlan ?? ["30 minutes cardio", "Strength training 3x/week"],
        motivationalMessage: parsed.motivationalMessage ?? "Every rep brings you closer to your goal.",
        generatedAt: new Date().toISOString(),
      })
    );
  } catch (err) {
    req.log.error({ err }, "AI recommendations failed, using fallback");
    res.json(
      GetAiRecommendationsResponse.parse({
        dailyCalorieTarget: profile?.calorieGoal ?? 2000,
        tips: [
          "Aim for 7-9 hours of quality sleep every night",
          "Drink at least 8 glasses of water daily",
          "Include vegetables in every meal",
          "Track your meals consistently for best results",
        ],
        workoutPlan: [
          "3 days of strength training per week",
          "2 days of cardio (30 min each)",
          "1 active recovery day with light stretching",
          "Progressive overload: increase weight by 5% weekly",
        ],
        motivationalMessage: "Consistency beats perfection. Show up every day and results will follow.",
        generatedAt: new Date().toISOString(),
      })
    );
  }
});

router.get("/ai/meal-suggestions", async (req, res): Promise<void> => {
  const profiles = await db.select().from(profileTable).limit(1);
  const profile = profiles[0];

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayMeals = await db.select().from(mealsTable).where(
    sql`${mealsTable.loggedAt} >= ${today.toISOString()} AND ${mealsTable.loggedAt} < ${tomorrow.toISOString()}`
  );

  const caloriesConsumed = todayMeals.reduce((acc, m) => acc + (m.calories ?? 0), 0);
  const remaining = (profile?.calorieGoal ?? 2000) - caloriesConsumed;
  const goal = profile?.fitnessGoal ?? "maintain";

  const prompt = `You are an AI nutritionist. Suggest 4 healthy meals for the rest of the day.

User data:
- Calories remaining today: ${remaining} kcal
- Fitness goal: ${goal}
- Protein goal: ${profile?.proteinGoalG ?? 150}g

Respond in JSON with an array of 4 meal suggestions:
[
  {
    "name": "<meal name>",
    "calories": <number>,
    "proteinG": <number>,
    "carbsG": <number>,
    "fatG": <number>,
    "mealType": "<breakfast|lunch|dinner|snack>"
  }
]`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 512,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(content);
    const suggestions = Array.isArray(parsed) ? parsed : (parsed.meals ?? parsed.suggestions ?? []);

    res.json(GetAiMealSuggestionsResponse.parse(suggestions));
  } catch (err) {
    req.log.error({ err }, "AI meal suggestions failed, using fallback");
    res.json(
      GetAiMealSuggestionsResponse.parse([
        { name: "Greek Yogurt with Berries", calories: 180, proteinG: 15, carbsG: 22, fatG: 4, mealType: "breakfast" },
        { name: "Grilled Chicken Salad", calories: 380, proteinG: 42, carbsG: 18, fatG: 12, mealType: "lunch" },
        { name: "Salmon with Quinoa", calories: 450, proteinG: 38, carbsG: 35, fatG: 14, mealType: "dinner" },
        { name: "Almonds & Apple", calories: 160, proteinG: 4, carbsG: 20, fatG: 9, mealType: "snack" },
      ])
    );
  }
});

export default router;
