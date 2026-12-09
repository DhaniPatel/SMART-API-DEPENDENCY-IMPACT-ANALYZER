
import RepositoryRepository from "../repositories/RepositoryRepository.js";
import { ImpactEngine } from "../impact-engine/ImpactEngine.js";

import path from "path";

class ImpactService {

    async analyze(repositoryId, fileId, userId) {

        // STEP 1: Find repository
        const repository =
            await RepositoryRepository.findById(repositoryId);

        if (!repository) {
            const error = new Error("Repository not found.");
            error.statusCode = 404;
            throw error;
        }

        // STEP 2: Verify repository ownership
        if (repository.owner.toString() !== userId.toString()) {
            const error = new Error(
                "You are not authorized to analyze this repository."
            );
            error.statusCode = 403;
            throw error;
        }

        // STEP 3: Get saved dependency graph
        const graph = repository.scanAnalysis?.graph;

        if (!graph || !graph.nodes || !graph.edges) {
            const error = new Error(
                "Dependency graph not found. Scan the repository first."
            );
            error.statusCode = 400;
            throw error;
        }

        // STEP 4: Verify selected file exists in graph
        const selectedNode = graph.nodes.find(
            node => node.id === fileId
        );

        if (!selectedNode) {
            const error = new Error(
                "Selected file does not exist in the dependency graph."
            );
            error.statusCode = 404;
            throw error;
        }

        // STEP 5: Run impact analysis
        const impactResult = ImpactEngine.analyze(
            fileId,
            graph
        );

        // STEP 6: Format affected files
        const affectedFiles = impactResult.affectedFiles.map(
            filePath => ({
                id: filePath,
                name: path.basename(filePath),
            })
        );

        // STEP 7: Return result
        return {
            repositoryId,
            target: {
                id: selectedNode.id,
                name: selectedNode.label,
            },
            totalAffected: impactResult.totalAffected,
            affectedFiles,
        };
    }
}

export default new ImpactService();
