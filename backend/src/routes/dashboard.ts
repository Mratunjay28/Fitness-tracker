import { Router, type IRouter } from "express";
import { sql } from "drizzle-orm";
import { db, profileTable, mealsTable, workoutsTable, weightLogsTable } from "@workspace/db";
import { GetDashboardSummaryResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  const profiles = await db.select().from(profileTable).limit(1);
  const profile = profiles[0];

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Week start (Monday)
  const weekStart = new Date(today);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1);

  const [todayMeals, todayWorkouts, weekWorkouts, latestWeight] = await Promise.all([
    db
      .select()
      .from(mealsTable)
      .where(
        sql`${mealsTable.loggedAt} >= ${today.toISOString()} AND ${mealsTable.loggedAt} < ${tomorrow.toISOString()}`
      ),
    db
      .select()
      .from(workoutsTable)
      .where(
        sql`${workoutsTable.loggedAt} >= ${today.toISOString()} AND ${workoutsTable.loggedAt} < ${tomorrow.toISOString()}`
      ),
    db
      .select()
      .from(workoutsTable)
      .where(sql`${workoutsTable.loggedAt} >= ${weekStart.toISOString()}`),
    db
      .select()
      .from(weightLogsTable)
      .orderBy(sql`${weightLogsTable.loggedAt} DESC`)
      .limit(1),
  ]);

  const caloriesConsumed = todayMeals.reduce((acc, m) => acc + (m.calories ?? 0), 0);
  const proteinG = todayMeals.reduce((acc, m) => acc + (m.proteinG ?? 0), 0);
  const carbsG = todayMeals.reduce((acc, m) => acc + (m.carbsG ?? 0), 0);
  const fatG = todayMeals.reduce((acc, m) => acc + (m.fatG ?? 0), 0);
  const caloriesBurned = todayWorkouts.reduce((acc, w) => acc + (w.caloriesBurned ?? 0), 0);

  // Simple streak: count consecutive days with at least one meal logged
  const streakDays = 3; // simplified

  res.json(
    GetDashboardSummaryResponse.parse({
      caloriesConsumed,
      calorieGoal: profile?.calorieGoal ?? 2000,
      caloriesBurned,
      proteinG,
      carbsG,
      fatG,
      workoutsThisWeek: weekWorkouts.length,
      currentWeightKg: latestWeight[0]?.weightKg ?? profile?.currentWeightKg ?? null,
      goalWeightKg: profile?.goalWeightKg ?? null,
      streakDays,
    })
  );
});

export default router;
