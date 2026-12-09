
import { Router } from "express";

import { ImpactController } from "../controllers/ImpactController.js";

import { authenticate } from "../middleware/authenticate.js";

import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get(
    "/:repositoryId",
    authenticate,
    asyncHandler(ImpactController.analyze)
);

export default router;
