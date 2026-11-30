import { Router } from "express";
import { validate } from "../../middleware/validate";
import { authenticate, optionalAuthenticate } from "../auth/auth.middleware";
import * as controller from "./events.controller";
import { bulkUsersSchema, createEventSchema, createInstanceSchema, updateEventSchema } from "./events.schema";

const router = Router();

router.get("/public", controller.listPublic);
router.post("/", authenticate, validate(createEventSchema), controller.create);
router.get("/", authenticate, controller.list);
router.get("/:id", optionalAuthenticate, controller.getOne);
router.put("/:id", authenticate, validate(updateEventSchema), controller.update);
router.delete("/:id", authenticate, controller.remove);
router.post("/:id/join/:instanceId", authenticate, controller.join);
router.post("/:id/instances", authenticate, validate(createInstanceSchema), controller.createInstance);
router.post("/:id/instances/:instanceId/register", authenticate, validate(bulkUsersSchema), controller.registerUsers);
router.post("/:id/instances/:instanceId/attend", authenticate, validate(bulkUsersSchema), controller.attendUsers);

export default router;
