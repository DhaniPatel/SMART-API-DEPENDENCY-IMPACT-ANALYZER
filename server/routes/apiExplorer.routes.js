
import { Router } from "express";

import { ApiExplorerController } from "../controllers/ApiExplorerController.js";
import { authenticate } from "../middleware/authenticate.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get(
    "/:repositoryId",
    authenticate,
    asyncHandler(ApiExplorerController.getEndpoints)
);

export default router;
