import { Router } from "express";
import { RepositoryController } from "../controllers/RepositoryController.js";
import { authenticate } from "../middleware/authenticate.js";
import { upload } from "../middleware/upload.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const repositoryRouter = Router();

repositoryRouter.use(authenticate);

repositoryRouter.post(
  "/upload",
  upload.single("repository"),
  asyncHandler(RepositoryController.upload)
);

repositoryRouter.get(
  "/:projectId",
  asyncHandler(RepositoryController.list)
);

export default repositoryRouter;