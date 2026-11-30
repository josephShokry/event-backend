import { Router } from "express";
import { validate } from "../../middleware/validate";
import * as controller from "./events.controller";
import { bulkUsersSchema, createEventSchema, createInstanceSchema } from "./events.schema";

const router = Router();
router.post("/", validate(createEventSchema), controller.create);
router.get("/", controller.list);
router.get("/:id", controller.getOne);
router.post("/:id/instances", validate(createInstanceSchema), controller.createInstance);
router.post("/:id/instances/:instanceId/register", validate(bulkUsersSchema), controller.registerUsers);
router.post("/:id/instances/:instanceId/attend", validate(bulkUsersSchema), controller.attendUsers);
export default router;
