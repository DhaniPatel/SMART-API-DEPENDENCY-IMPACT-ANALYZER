import { ProjectService } from "../services/ProjectService.js";

export const ProjectController = Object.freeze({

  async create(request, response) {

    const project = await ProjectService.createProject(
      request.auth.userId,
      request.body
    );

    response.status(201).json({
      success: true,
      message: "Project created successfully.",
      project,
    });

  },

  async getAll(request, response) {

    const projects = await ProjectService.getProjects(
      request.auth.userId
    );

    response.status(200).json({
      success: true,
      projects,
    });

  },

  async getById(request, response) {

    const project = await ProjectService.getProject(
      request.auth.userId,
      request.params.id
    );

    response.status(200).json({
      success: true,
      project,
    });

  },

  async update(request, response) {

    const project = await ProjectService.updateProject(
      request.auth.userId,
      request.params.id,
      request.body
    );

    response.status(200).json({
      success: true,
      message: "Project updated successfully.",
      project,
    });

  },

  async delete(request, response) {

    await ProjectService.deleteProject(
      request.auth.userId,
      request.params.id
    );

    response.status(200).json({
      success: true,
      message: "Project deleted successfully.",
    });

  },

});