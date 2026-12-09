
import ApiExplorerService from "../services/ApiExplorerService.js";

export const ApiExplorerController = Object.freeze({
    async getEndpoints(request, response) {
        const result = await ApiExplorerService.getEndpoints(
            request.params.repositoryId,
            request.auth.userId
        );

        response.status(200).json({
            success: true,
            message: "API endpoints retrieved successfully.",
            data: result,
        });
    },
});
