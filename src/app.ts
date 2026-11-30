import cors from "cors";
import express from "express";
import helmet from "helmet";
import { errorHandler, notFound } from "./middleware/error";
import userRoutes from "./modules/users/users.routes";
import eventRoutes from "./modules/events/events.routes";
import authRoutes from "./modules/auth/auth.routes";

// The app is built here and started in index.ts. Keeping them separate
// lets tests import `app` without opening a port.
const app = express();

const isAllowedOrigin = (origin: string) => {
  try {
    const hostname = new URL(origin).hostname.toLowerCase();
    const isLocal = hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
    const isAttendVercel = hostname.startsWith("attend-frontend-") && hostname.endsWith(".vercel.app");
    return isLocal || isAttendVercel;
  } catch {
    return false;
  }
};

app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    // Requests without an Origin header (for example, health checks) are allowed.
    callback(null, !origin || isAllowedOrigin(origin));
  },
}));
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/auth", authRoutes);

// Order matters: these two must come last.
app.use(notFound);
app.use(errorHandler);

export default app;
