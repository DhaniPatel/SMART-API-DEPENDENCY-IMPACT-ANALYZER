
import { Router } from "express";
import { ReportController } from "../controllers/ReportController.js";
import { authenticate } from "../middleware/authenticate.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const reportRouter = Router();

reportRouter.use(authenticate);

reportRouter.get(
  "/:repositoryId",
  asyncHandler(ReportController.generate)
);

export default reportRouter;
