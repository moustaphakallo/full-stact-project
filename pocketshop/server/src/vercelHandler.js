import app from "./app.js";
import { connectDatabase } from "./config/database.js";

export default async function vercelHandler(req, res) {
  const requestUrl = new URL(req.url || "/", "http://vercel.local");
  const apiPath = requestUrl.searchParams.get("__pocketshop_api_path");
  if (apiPath !== null) {
    requestUrl.searchParams.delete("__pocketshop_api_path");
    requestUrl.pathname = `/api/${apiPath.replace(/^\/+/, "")}`;
    req.url = `${requestUrl.pathname}${requestUrl.search}`;
  }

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
