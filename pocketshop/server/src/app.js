import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import walletRoutes from "./routes/wallet.routes.js";
import orderRoutes from "./routes/order.routes.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import productRoutes from "./routes/product.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));
app.use(cors({
  origin(origin, callback) {
    const configuredOrigins = (process.env.CLIENT_URL || "")
      .split(",")
      .map((value) => value.trim().replace(/\/+$/, ""))
      .filter(Boolean);
    const allowedOrigins = [
      ...configuredOrigins,
      "http://localhost:5173",
      "http://localhost:3000",
      "http://127.0.0.1:5173",
      "https://full-stact-project-fvbx.vercel.app",
    ];

    callback(null, !origin || allowedOrigins.includes(origin));
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/wallet", walletRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/admin", adminRoutes);

app.route(["/api/v1/health", "/api/v1/healthCheck", "/api/health"])
  .get((_req, res) => {
    res.status(200).json({
      success: true,
      message: "API is running",
    });
  })
  .post((_req, res) => {
    res.status(200).json({
      success: true,
      message: "API is running",
    });
  });
app.use(notFound);
app.use(errorHandler);

export default app;