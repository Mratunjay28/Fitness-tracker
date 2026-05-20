import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, profileTable } from "@workspace/db";
import { GetProfileResponse, UpdateProfileBody, UpdateProfileResponse } from "@workspace/api-zod";

const router: IRouter = Router();

async function ensureProfile() {
  const rows = await db.select().from(profileTable).limit(1);
  if (rows.length === 0) {
    const [profile] = await db
      .insert(profileTable)
      .values({
        name: "Alex Johnson",
        email: "alex@fitai.com",
        age: 28,
        heightCm: 178,
        currentWeightKg: 82.5,
        goalWeightKg: 75,
        fitnessGoal: "lose_weight",
        calorieGoal: 2000,
        proteinGoalG: 150,
        carbGoalG: 200,
        fatGoalG: 65,
        darkMode: true,
      })
      .returning();
    return profile;
  }
  return rows[0];
}

router.get("/profile", async (req, res): Promise<void> => {
  const profile = await ensureProfile();
  res.json(GetProfileResponse.parse(profile));
});

router.put("/profile", async (req, res): Promise<void> => {
  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await ensureProfile();
  const [updated] = await db
    .update(profileTable)
    .set(parsed.data)
    .where(eq(profileTable.id, existing.id))
    .returning();

  res.json(UpdateProfileResponse.parse(updated));
});

export default router;
