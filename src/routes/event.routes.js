import { Router } from "express";
import { asyncHandler } from "#lib/async-handler";
import { validate } from "#lib/validate";
import { isAuthenticated } from "#middlewares/auth.middleware";
import * as eventController from "#controllers/event.controller";
import { createEventSchema } from "#schemas/event.schema";

const router = Router();

router.use(isAuthenticated);

router.get("/", asyncHandler(eventController.listEvents));
router.post("/", validate(createEventSchema), asyncHandler(eventController.createEvent));
router.post("/:id/join", asyncHandler(eventController.joinEvent));
router.delete("/:id/join", asyncHandler(eventController.leaveEvent));

export default router;
