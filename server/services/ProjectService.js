import ProjectRepository from "../repositories/ProjectRepository.js";
import { AppError } from "../utils/AppError.js";

export const ProjectService = Object.freeze({

  async createProject(userId, data) {

    return await ProjectRepository.create({
      ...data,
      owner: userId,
    });

  },

  async getProjects(userId) {

    return await ProjectRepository.findAllByOwner(userId);

  },

  async getProject(userId, projectId) {

    const project = await ProjectRepository.findById(projectId);

    if (!project) {
      throw new AppError("Project not found.", 404);
    }

    if (project.owner.toString() !== userId) {
      throw new AppError("You are not authorized to access this project.", 403);
    }

    return project;

  },

  async updateProject(userId, projectId, data) {

    await this.getProject(userId, projectId);

    return await ProjectRepository.update(projectId, data);

  },

  async deleteProject(userId, projectId) {

    await this.getProject(userId, projectId);

    await ProjectRepository.delete(projectId);

  },

});