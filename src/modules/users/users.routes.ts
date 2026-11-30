import { Router } from "express";
import { validate } from "../../middleware/validate";
import * as controller from "./users.controller";
import { createUserSchema, updateUserSchema } from "./users.schema";
import { authenticate } from "../auth/auth.middleware";

const router = Router();
router.use(authenticate);
router.post("/", validate(createUserSchema), controller.create);
router.get("/", controller.list);
router.get("/:id", controller.getOne);
router.put("/:id", validate(updateUserSchema), controller.update);
router.delete("/:id", controller.remove);
export default router;
