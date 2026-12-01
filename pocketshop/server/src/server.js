import dns from "node:dns";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

import app from "./app.js";
import { closeDatabase, connectDatabase } from "./config/database.js";

// Configuration DNS
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Charger le fichier .env situé dans server/
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({
  path: resolve(__dirname, "../.env"),
});

if (!process.env.JWT_SECRET?.trim()) {
  throw new Error("JWT_SECRET manquant dans server/.env");
}

const PORT = process.env.PORT || 5000;
let httpServer;
let stopping = false;

async function stopServer() {
  if (stopping) {
    return;
  }
  stopping = true;

  if (httpServer) {
    await new Promise((resolveClose, rejectClose) => {
      httpServer.close((error) => {
        if (error) {
          rejectClose(error);
          return;
        }
        resolveClose();
      });
    });
  }

  await closeDatabase();
}

const startServer = async () => {
  try {
    await connectDatabase();

    httpServer = app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Erreur de démarrage :", error.message);
    try {
      await closeDatabase();
    } catch (closeError) {
      console.error("Erreur de fermeture :", closeError.message);
    }
    process.exitCode = 1;
  }
};

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    stopServer().catch((error) => {
      console.error("Erreur d'arrêt :", error.message);
      process.exitCode = 1;
    });
  });
}

startServer();
