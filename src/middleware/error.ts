import type { ErrorRequestHandler, RequestHandler } from "express";
import { Error as MongooseError } from "mongoose";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";
import { env } from "../config/env";

export const notFound: RequestHandler = (req, _res, next) => {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// Express recognises an error handler by its 4 arguments. Keep `_next`.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message, details: err.details });
    return;
  }

  // Zod errors thrown outside the `validate` middleware (e.g. query params)
  if (err instanceof ZodError) {
    res.status(400).json({ message: "Validation failed", details: err.issues });
    return;
  }

  // Mongoose: invalid ObjectId in a route parameter.
  if (err instanceof MongooseError.CastError) {
    res.status(400).json({ message: `Invalid ${err.path}: ${err.value}` });
    return;
  }

  // Mongoose: schema validation failed
  if (err instanceof MongooseError.ValidationError) {
    res.status(400).json({ message: "Validation failed", details: err.errors });
    return;
  }

  // MongoDB: duplicate key (unique index).
  if (err?.code === 11000) {
    res.status(409).json({ message: "Duplicate value", details: err.keyValue });
    return;
  }

  console.error(err);
  res.status(500).json({
    message: "Internal server error",
    ...(env.NODE_ENV !== "production" && { stack: err?.stack }),
  });
};
