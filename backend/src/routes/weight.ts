import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, weightLogsTable, profileTable } from "@workspace/db";
import {
  GetWeightLogsResponse,
  GetWeightLogsResponseItem,
  CreateWeightLogBody,
  DeleteWeightLogParams,
  GetBmiResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/weight", async (req, res): Promise<void> => {
  const logs = await db
    .select()
    .from(weightLogsTable)
    .orderBy(weightLogsTable.loggedAt);

  res.json(
    GetWeightLogsResponse.parse(
      logs.map((l) => ({ ...l, loggedAt: l.loggedAt.toISOString() }))
    )
  );
});

router.post("/weight", async (req, res): Promise<void> => {
  const parsed = CreateWeightLogBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [log] = await db
    .insert(weightLogsTable)
    .values({
      weightKg: parsed.data.weightKg,
      notes: parsed.data.notes ?? null,
      loggedAt: parsed.data.loggedAt ? new Date(parsed.data.loggedAt) : new Date(),
    })
    .returning();

  // Update current weight on profile
  const profiles = await db.select().from(profileTable).limit(1);
  if (profiles.length > 0) {
    await db
      .update(profileTable)
      .set({ currentWeightKg: log.weightKg })
      .where(eq(profileTable.id, profiles[0].id));
  }

  res
    .status(201)
    .json(GetWeightLogsResponseItem.parse({ ...log, loggedAt: log.loggedAt.toISOString() }));
});

router.delete("/weight/:id", async (req, res): Promise<void> => {
  const params = DeleteWeightLogParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [log] = await db
    .delete(weightLogsTable)
    .where(eq(weightLogsTable.id, params.data.id))
    .returning();

  if (!log) {
    res.status(404).json({ error: "Weight log not found" });
    return;
  }

  res.sendStatus(204);
});

router.get("/weight/bmi", async (req, res): Promise<void> => {
  const profiles = await db.select().from(profileTable).limit(1);
  const profile = profiles[0];

  if (!profile || !profile.heightCm || !profile.currentWeightKg) {
    res.json(
      GetBmiResponse.parse({
        bmi: null,
        category: null,
        heightCm: profile?.heightCm ?? null,
        weightKg: profile?.currentWeightKg ?? null,
      })
    );
    return;
  }

  const heightM = profile.heightCm / 100;
  const bmi = profile.currentWeightKg / (heightM * heightM);

  let category = "Normal";
  if (bmi < 18.5) category = "Underweight";
  else if (bmi < 25) category = "Normal";
  else if (bmi < 30) category = "Overweight";
  else category = "Obese";

  res.json(
    GetBmiResponse.parse({
      bmi: Math.round(bmi * 10) / 10,
      category,
      heightCm: profile.heightCm,
      weightKg: profile.currentWeightKg,
    })
  );
});

export default router;
