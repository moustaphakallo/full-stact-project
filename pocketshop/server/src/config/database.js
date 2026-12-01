import mongoose from "mongoose";
import Product from "../models/Product.models.js";
import sampleProducts from "./sampleProducts.js";

let seedHasRun = false;
let memoryReplicaSet;

async function seedProducts() {
  if (seedHasRun) {
    return;
  }

  seedHasRun = true;

  let added = 0;

  for (const product of sampleProducts) {
    const result = await Product.updateOne(
      { name: product.name },
      { $setOnInsert: product },
      { upsert: true },
    );

    added += result.upsertedCount;
  }

  if (added > 0) {
    console.log(`${added} produits de démonstration ajoutés`);
  }
}

async function connectMemoryDatabase() {
  const { MongoMemoryReplSet } = await import("mongodb-memory-server");
  memoryReplicaSet = await MongoMemoryReplSet.create({
    replSet: { count: 1 },
  });
  await mongoose.connect(memoryReplicaSet.getUri(), {
    serverSelectionTimeoutMS: 10000,
  });
  console.log("MongoDB temporaire de développement connecté");
}

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    await seedProducts();
    return;
  }

  const mongoUri = process.env.MONGODB_URI?.trim();
  const isDevelopment = process.env.NODE_ENV === "development";

  if (!mongoUri && !isDevelopment) {
    throw new Error("MONGODB_URI est manquant dans l'environnement");
  }

  try {
    if (mongoUri) {
      try {
        await mongoose.connect(mongoUri, {
          serverSelectionTimeoutMS: 10000,
        });
        console.log("MongoDB Atlas connecté avec succès");
      } catch (error) {
        if (!isDevelopment) {
          throw error;
        }

        console.warn(
          `MongoDB Atlas indisponible en développement; bascule vers la base temporaire : ${error.message}`,
        );
        await mongoose.disconnect();
        await connectMemoryDatabase();
      }
    } else {
      await connectMemoryDatabase();
    }

    await seedProducts();
  } catch (error) {
    if (memoryReplicaSet) {
      await mongoose.disconnect();
      await memoryReplicaSet.stop();
      memoryReplicaSet = undefined;
    }
    console.error("Erreur de connexion MongoDB :", error.message);
    throw error;
  }
}

export async function closeDatabase() {
  const replicaSet = memoryReplicaSet;
  memoryReplicaSet = undefined;
  seedHasRun = false;

  try {
    await mongoose.disconnect();
  } finally {
    if (replicaSet) {
      await replicaSet.stop();
    }
  }
}