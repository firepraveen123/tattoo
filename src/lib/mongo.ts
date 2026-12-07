import bcrypt from "bcryptjs";
import { MongoClient, type Db } from "mongodb";

const globalForMongo = globalThis as unknown as {
  mongoClient?: MongoClient;
  mongoPromise?: Promise<MongoClient>;
  mongoSeeded?: boolean;
};

const DB_NAME = process.env.MONGODB_DB_NAME || "impressive_tattoo_crm";

function isConfiguredUri(uri: string | undefined): uri is string {
  return Boolean(
    uri &&
      !uri.includes("<db_password>") &&
      !uri.includes("<db_username>")
  );
}

export async function getMongoDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI;
  if (!isConfiguredUri(uri)) return null;

  if (!globalForMongo.mongoPromise) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 3000,
      connectTimeoutMS: 3000,
    });
    globalForMongo.mongoClient = client;
    globalForMongo.mongoPromise = client.connect();
  }

  try {
    const client = await globalForMongo.mongoPromise;
    return client.db(DB_NAME);
  } catch (err) {
    globalForMongo.mongoPromise = undefined;
    globalForMongo.mongoClient = undefined;
    throw err;
  }
}

export async function ensureMongoAdminUser(): Promise<boolean> {
  const db = await getMongoDb();
  if (!db) return false;
  if (globalForMongo.mongoSeeded) return true;

  const col = db.collection("admin_users");
  const adminEmail = "admin@tattoo.com";

  await col.deleteMany({
    email: { $regex: "^pravenkumar@TATTOO\\.com$", $options: "i" },
  });

  const existing = await col.findOne({
    email: { $regex: `^${adminEmail}$`, $options: "i" },
  });

  if (!existing) {
    const passwordHash = await bcrypt.hash("Admin@123", 10);
    await col.insertOne({
      email: adminEmail,
      passwordHash,
      role: "ADMIN",
      createdAt: new Date(),
    });
  }

  globalForMongo.mongoSeeded = true;
  return true;
}

export interface MongoStatus {
  healthy: boolean;
  cluster: string;
  database: string;
  collectionsCount: number;
  lastChecked: string;
  error?: string;
}

export async function getMongoStatus(): Promise<MongoStatus> {
  const uri = process.env.MONGODB_URI;
  const now = new Date().toISOString();

  if (!isConfiguredUri(uri)) {
    return {
      healthy: false,
      cluster: "Cluster0 (cluster0.jpknpby.mongodb.net)",
      database: DB_NAME,
      collectionsCount: 0,
      lastChecked: now,
      error: "Set your Atlas password in MONGODB_URI inside .env",
    };
  }

  try {
    const db = await getMongoDb();
    if (!db) {
      throw new Error("MongoDB client unavailable");
    }
    await db.command({ ping: 1 });
    const collections = await db.listCollections().toArray();
    return {
      healthy: true,
      cluster: "Cluster0 (cluster0.jpknpby.mongodb.net)",
      database: DB_NAME,
      collectionsCount: collections.length,
      lastChecked: now,
    };
  } catch (err) {
    globalForMongo.mongoPromise = undefined;
    return {
      healthy: false,
      cluster: "Cluster0 (cluster0.jpknpby.mongodb.net)",
      database: DB_NAME,
      collectionsCount: 0,
      lastChecked: now,
      error:
        err instanceof Error ? err.message : "Unable to connect to MongoDB",
    };
  }
}

