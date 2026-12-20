import app from "./app.js";
import { connectDatabase } from "./config/database.js";

export default async function vercelHandler(req, res) {
  if (!process.env.MONGODB_URI?.trim()) {
    return res.status(503).json({
      message: "MONGODB_URI is not configured in the Vercel environment.",
    });
  }

  try {
    await connectDatabase();
  } catch (error) {
    console.error("Vercel MongoDB connection failed:", error.message);
    return res.status(503).json({
      message: "Database unavailable. Check MONGODB_URI and MongoDB Atlas network access.",
    });
  }

  return app(req, res);
}
