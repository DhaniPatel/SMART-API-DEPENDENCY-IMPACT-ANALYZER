
import { Router } from "express";
import { RiskController } from "../controllers/RiskController.js";
import { authenticate } from "../middleware/authenticate.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get(
  "/:repositoryId",
  authenticate,
  asyncHandler(RiskController.analyze)
);

export default router;
