import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, workoutsTable, exercisesTable } from "@workspace/db";
import {
  GetWorkoutsResponse,
  GetWorkoutsResponseItem,
  CreateWorkoutBody,
  GetWorkoutParams,
  GetWorkoutResponse,
  UpdateWorkoutParams,
  UpdateWorkoutBody,
  UpdateWorkoutResponse,
  DeleteWorkoutParams,
  GetWeeklyWorkoutStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getWorkoutWithExercises(id: number) {
  const [workout] = await db
    .select()
    .from(workoutsTable)
    .where(eq(workoutsTable.id, id));
  if (!workout) return null;

  const exercises = await db
    .select()
    .from(exercisesTable)
    .where(eq(exercisesTable.workoutId, id));

  return {
    ...workout,
    loggedAt: workout.loggedAt.toISOString(),
    exercises,
  };
}

router.get("/workouts/stats/weekly", async (req, res): Promise<void> => {
  const result = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - i);
    const nextDay = new Date(day);
    nextDay.setDate(nextDay.getDate() + 1);

    const rows = await db
      .select()
      .from(workoutsTable)
      .where(
        sql`${workoutsTable.loggedAt} >= ${day.toISOString()} AND ${workoutsTable.loggedAt} < ${nextDay.toISOString()}`
      );

    result.push({
      date: day.toISOString().split("T")[0],
      caloriesBurned: rows.reduce((acc, w) => acc + (w.caloriesBurned ?? 0), 0),
      workoutCount: rows.length,
    });
  }
  res.json(GetWeeklyWorkoutStatsResponse.parse(result));
});

router.get("/workouts", async (req, res): Promise<void> => {
  const workouts = await db
    .select()
    .from(workoutsTable)
    .orderBy(sql`${workoutsTable.loggedAt} DESC`);

  const result = await Promise.all(
    workouts.map(async (w) => {
      const exercises = await db
        .select()
        .from(exercisesTable)
        .where(eq(exercisesTable.workoutId, w.id));
      return { ...w, loggedAt: w.loggedAt.toISOString(), exercises };
    })
  );

  res.json(GetWorkoutsResponse.parse(result));
});

router.post("/workouts", async (req, res): Promise<void> => {
  const parsed = CreateWorkoutBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { exercises, ...workoutData } = parsed.data;
  const [workout] = await db
    .insert(workoutsTable)
    .values({
      name: workoutData.name,
      durationMinutes: workoutData.durationMinutes ?? null,
      caloriesBurned: workoutData.caloriesBurned ?? null,
      notes: workoutData.notes ?? null,
      loggedAt: workoutData.loggedAt ? new Date(workoutData.loggedAt) : new Date(),
    })
    .returning();

  if (exercises && exercises.length > 0) {
    await db.insert(exercisesTable).values(
      exercises.map((e) => ({
        workoutId: workout.id,
        name: e.name,
        sets: e.sets ?? null,
        reps: e.reps ?? null,
        weightKg: e.weightKg ?? null,
        durationMinutes: e.durationMinutes ?? null,
      }))
    );
  }

  const full = await getWorkoutWithExercises(workout.id);
  res.status(201).json(GetWorkoutsResponseItem.parse(full));
});

router.get("/workouts/:id", async (req, res): Promise<void> => {
  const params = GetWorkoutParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const full = await getWorkoutWithExercises(params.data.id);
  if (!full) {
    res.status(404).json({ error: "Workout not found" });
    return;
  }

  res.json(GetWorkoutResponse.parse(full));
});

router.patch("/workouts/:id", async (req, res): Promise<void> => {
  const params = UpdateWorkoutParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateWorkoutBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(workoutsTable)
    .set(parsed.data)
    .where(eq(workoutsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Workout not found" });
    return;
  }

  const full = await getWorkoutWithExercises(updated.id);
  res.json(UpdateWorkoutResponse.parse(full));
});

router.delete("/workouts/:id", async (req, res): Promise<void> => {
  const params = DeleteWorkoutParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(exercisesTable).where(eq(exercisesTable.workoutId, params.data.id));
  const [workout] = await db
    .delete(workoutsTable)
    .where(eq(workoutsTable.id, params.data.id))
    .returning();

  if (!workout) {
    res.status(404).json({ error: "Workout not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
