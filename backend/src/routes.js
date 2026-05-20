import { Router } from "express";

const router = Router();

const fallback = {
  profile: {
    name: "FitAI User",
    email: "user@example.com",
    goal: "Build a healthy routine",
  },
  meals: [
    { id: "1", name: "Oatmeal", calories: 320 },
    { id: "2", name: "Grilled chicken salad", calories: 420 },
  ],
  workouts: [
    { id: "1", name: "Push-ups", duration: 15 },
    { id: "2", name: "Evening jog", duration: 30 },
  ],
};

function getCollection(req, name) {
  if (req.app.locals.db) {
    return req.app.locals.db.collection(name);
  }

  return {
    find: () => ({ toArray: async () => fallback[name] || [] }),
    insertOne: async (doc) => {
      const nextId = String((fallback[name]?.length || 0) + 1);
      const item = { id: nextId, ...doc };
      if (!Array.isArray(fallback[name])) {
        fallback[name] = [item];
      } else {
        fallback[name].push(item);
      }
      return { insertedId: nextId };
    },
  };
}

router.get("/health", (req, res) => {
  res.json({ status: "ok", backend: "mern-api", connected: Boolean(req.app.locals.db) });
});

router.get("/profile", async (req, res) => {
  if (req.app.locals.db) {
    const profile = await req.app.locals.db.collection("profile").findOne({});
    return res.json(profile || fallback.profile);
  }
  res.json(fallback.profile);
});

router.get("/meals", async (req, res) => {
  const collection = getCollection(req, "meals");
  const meals = await collection.find().toArray();
  res.json(meals);
});

router.post("/meals", async (req, res) => {
  const { name, calories } = req.body;
  if (!name) {
    return res.status(400).json({ error: "Meal name is required." });
  }

  const meal = { name, calories: Number(calories) || 0, createdAt: new Date() };
  const result = await getCollection(req, "meals").insertOne(meal);
  res.json({ _id: result.insertedId, ...meal });
});

router.get("/workouts", async (req, res) => {
  const collection = getCollection(req, "workouts");
  const workouts = await collection.find().toArray();
  res.json(workouts);
});

router.post("/workouts", async (req, res) => {
  const { name, duration } = req.body;
  if (!name) {
    return res.status(400).json({ error: "Workout name is required." });
  }

  const workout = { name, duration: Number(duration) || 0, createdAt: new Date() };
  const result = await getCollection(req, "workouts").insertOne(workout);
  res.json({ _id: result.insertedId, ...workout });
});

export default router;
