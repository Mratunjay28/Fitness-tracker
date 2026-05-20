import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const dbName = process.env.MONGODB_DB || "fitai";

let db = null;

export async function connectDatabase() {
  if (db) {
    return db;
  }

  try {
    const client = new MongoClient(uri);
    await client.connect();
    db = client.db(dbName);
    return db;
  } catch (error) {
    console.warn("Failed to connect to MongoDB:", error.message);
    return null;
  }
}
