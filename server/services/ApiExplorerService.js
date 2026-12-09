
import RepositoryRepository from "../repositories/RepositoryRepository.js";

class ApiExplorerService {
    async getEndpoints(repositoryId, userId) {
        const repository =
            await RepositoryRepository.findById(repositoryId);

        if (!repository) {
            const error = new Error("Repository not found.");
            error.statusCode = 404;
            throw error;
        }

        if (repository.owner.toString() !== userId.toString()) {
            const error = new Error(
                "You are not authorized to access this repository."
            );
            error.statusCode = 403;
            throw error;
        }

        if (repository.scanStatus !== "SCANNED") {
            const error = new Error(
                "Please scan the repository before viewing API endpoints."
            );
            error.statusCode = 400;
            throw error;
        }

        const apiEndpoints =
            repository.scanAnalysis?.apiEndpoints || [];

        return {
            repositoryId: repository._id,
            totalApiEndpoints: apiEndpoints.length,
            apiEndpoints,
        };
    }
}

export default new ApiExplorerService();
