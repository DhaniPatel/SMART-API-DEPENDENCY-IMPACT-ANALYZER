import { Router } from "express";

import { ScannerController } from "../controllers/ScannerController.js";

import { authenticate } from "../middleware/authenticate.js";

import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.post(

    "/start/:repositoryId",

    authenticate,

    asyncHandler(

        ScannerController.start

    )

);

export default router;