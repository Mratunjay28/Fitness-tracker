import express from "express";
import cors from "cors";
import router from "./routes.js";
import { connectDatabase } from "./db.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const db = await connectDatabase();
if (db) {
  app.locals.db = db;
  console.log("Connected to MongoDB");
} else {
  console.warn("MongoDB connection failed; using fallback memory storage.");
}

app.use("/api", router);

export default app;
