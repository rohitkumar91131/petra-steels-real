import { MongoClient } from "mongodb";

const globalMongo = globalThis as typeof globalThis & {
  petraMongoClient?: Promise<MongoClient>;
};

export function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGODB_URI environment variable");

  if (!globalMongo.petraMongoClient) {
    const client = new MongoClient(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 5000 });
    globalMongo.petraMongoClient = client.connect().catch((error: unknown) => {
      delete globalMongo.petraMongoClient;
      throw error;
    });
  }
  return globalMongo.petraMongoClient;
}

export function getDatabaseName() {
  return process.env.MONGODB_DB || "petra_steel";
}
