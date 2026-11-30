import cors from "cors";
import express from "express";
import helmet from "helmet";
import { errorHandler, notFound } from "./middleware/error";
import userRoutes from "./modules/users/users.routes";
import eventRoutes from "./modules/events/events.routes";

// The app is built here and started in index.ts. Keeping them separate
// lets tests import `app` without opening a port.
const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);

// Order matters: these two must come last.
app.use(notFound);
app.use(errorHandler);

export default app;
