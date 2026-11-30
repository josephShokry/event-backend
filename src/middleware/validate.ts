import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { AppError } from "../utils/AppError";

// Usage: router.post("/", validate(createUserSchema), controller)
// On success, req.body is replaced with the parsed (and typed) data.
export const validate =
  (schema: ZodType): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map((i) => ({
        field: i.path.join("."),
        message: i.message,
      }));
      throw new AppError(400, "Validation failed", details);
    }
    req.body = result.data;
    next();
  };
