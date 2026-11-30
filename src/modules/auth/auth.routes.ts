import { Router } from "express";
import { validate } from "../../middleware/validate";
import { authenticate } from "./auth.middleware";
import * as controller from "./auth.controller";
import { googleSignInSchema, signInSchema, signUpSchema } from "./auth.schema";

const router = Router();

router.post("/signup", validate(signUpSchema), controller.signUp);
router.post("/login", validate(signInSchema), controller.signIn);
router.post("/google", validate(googleSignInSchema), controller.signInWithGoogle);
router.get("/me", authenticate, controller.me);

export default router;
