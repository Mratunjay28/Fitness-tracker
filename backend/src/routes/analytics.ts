import { Router, type IRouter } from "express";
import { sql } from "drizzle-orm";
import { db, mealsTable, workoutsTable, weightLogsTable } from "@workspace/db";
import { GetWeeklyAnalyticsResponse, GetMonthlyAnalyticsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/analytics/weekly", async (req, res): Promise<void> => {
  const days = [];
  let totalCaloriesConsumed = 0;
  let totalCaloriesBurned = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;

  for (let i = 6; i >= 0; i--) {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - i);
    const nextDay = new Date(day);
    nextDay.setDate(nextDay.getDate() + 1);

    const [mealRows, workoutRows] = await Promise.all([
      db
        .select()
        .from(mealsTable)
        .where(
          sql`${mealsTable.loggedAt} >= ${day.toISOString()} AND ${mealsTable.loggedAt} < ${nextDay.toISOString()}`
        ),
      db
        .select()
        .from(workoutsTable)
        .where(
          sql`${workoutsTable.loggedAt} >= ${day.toISOString()} AND ${workoutsTable.loggedAt} < ${nextDay.toISOString()}`
        ),
    ]);

    const caloriesConsumed = mealRows.reduce((acc, m) => acc + (m.calories ?? 0), 0);
    const caloriesBurned = workoutRows.reduce((acc, w) => acc + (w.caloriesBurned ?? 0), 0);
    const proteinG = mealRows.reduce((acc, m) => acc + (m.proteinG ?? 0), 0);
    const carbsG = mealRows.reduce((acc, m) => acc + (m.carbsG ?? 0), 0);
    const fatG = mealRows.reduce((acc, m) => acc + (m.fatG ?? 0), 0);

    totalCaloriesConsumed += caloriesConsumed;
    totalCaloriesBurned += caloriesBurned;
    totalProtein += proteinG;
    totalCarbs += carbsG;
    totalFat += fatG;

    days.push({
      date: day.toISOString().split("T")[0],
      caloriesConsumed,
      caloriesBurned,
      proteinG,
      carbsG,
      fatG,
    });
  }

  res.json(
    GetWeeklyAnalyticsResponse.parse({
      days,
      totalCaloriesConsumed,
      totalCaloriesBurned,
      avgProteinG: Math.round(totalProtein / 7),
      avgCarbsG: Math.round(totalCarbs / 7),
      avgFatG: Math.round(totalFat / 7),
    })
  );
});

router.get("/analytics/monthly", async (req, res): Promise<void> => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [weightLogs, mealRows] = await Promise.all([
    db
      .select()
      .from(weightLogsTable)
      .where(sql`${weightLogsTable.loggedAt} >= ${thirtyDaysAgo.toISOString()}`)
      .orderBy(weightLogsTable.loggedAt),
    db
      .select()
      .from(mealsTable)
      .where(sql`${mealsTable.loggedAt} >= ${thirtyDaysAgo.toISOString()}`),
  ]);

  const weightTrend = weightLogs.map((w) => ({
    date: w.loggedAt.toISOString().split("T")[0],
    weightKg: w.weightKg,
  }));

  const totalCals = mealRows.reduce((acc, m) => acc + (m.calories ?? 0), 0);
  const avgCaloriesPerDay = mealRows.length > 0 ? Math.round(totalCals / 30) : 0;

  const weightChangeKg =
    weightTrend.length >= 2
      ? Math.round((weightTrend[weightTrend.length - 1].weightKg - weightTrend[0].weightKg) * 10) / 10
      : null;

  res.json(
    GetMonthlyAnalyticsResponse.parse({
      weightTrend,
      avgCaloriesPerDay,
      weightChangKg: weightChangeKg,
    })
  );
});

export default router;
