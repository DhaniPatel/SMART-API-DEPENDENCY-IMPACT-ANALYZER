import RepositoryRepository from "../repositories/RepositoryRepository.js";
import ProjectRepository from "../repositories/ProjectRepository.js";
import { AppError } from "../utils/AppError.js";

export const RepositoryService = Object.freeze({

  async uploadRepository(userId, data) {

    const project = await ProjectRepository.findById(data.project);

    if (!project) {
      throw new AppError("Project not found.", 404);
    }

    if (project.owner.toString() !== userId) {
      throw new AppError(
        "You are not authorized to access this project.",
        403
      );
    }

    return await RepositoryRepository.create(data);

  },

  async getRepositories(userId, projectId) {

    const project = await ProjectRepository.findById(projectId);

    if (!project) {
      throw new AppError("Project not found.", 404);
    }

    if (project.owner.toString() !== userId) {
      throw new AppError(
        "You are not authorized to access this project.",
        403
      );
    }

    return await RepositoryRepository.findByProject(projectId);

  },

});