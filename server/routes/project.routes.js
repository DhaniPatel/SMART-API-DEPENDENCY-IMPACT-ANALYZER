import { Router } from "express";
import { ProjectController } from "../controllers/ProjectController.js";
import { authenticate } from "../middleware/authenticate.js";
import validateProjectRequest from "../middleware/validateProjectRequest.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const projectRouter = Router();

projectRouter.use(authenticate);

projectRouter.get(
  "/",
  asyncHandler(ProjectController.getAll)
);

projectRouter.get(
  "/:id",
  asyncHandler(ProjectController.getById)
);

projectRouter.post(
  "/",
  validateProjectRequest,
  asyncHandler(ProjectController.create)
);

projectRouter.put(
  "/:id",
  validateProjectRequest,
  asyncHandler(ProjectController.update)
);

projectRouter.delete(
  "/:id",
  asyncHandler(ProjectController.delete)
);

export default projectRouter;