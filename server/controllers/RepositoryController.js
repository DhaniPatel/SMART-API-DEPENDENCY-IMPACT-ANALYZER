import { RepositoryService } from "../services/RepositoryService.js";

export const RepositoryController = Object.freeze({

  async upload(request, response) {

    const repository = await RepositoryService.uploadRepository(
      request.auth.userId,
      {
        project: request.body.project,
        owner: request.auth.userId,
        uploadType: "ZIP",
        fileName: request.file.originalname,
        filePath: request.file.path,
      }
    );

    response.status(201).json({
      success: true,
      message: "Repository uploaded successfully.",
      repository,
    });

  },

  async list(request, response) {

    const repositories =
      await RepositoryService.getRepositories(
        request.auth.userId,
        request.params.projectId
      );

    response.status(200).json({
      success: true,
      repositories,
    });

  },

});