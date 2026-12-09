
import path from "path";
import RepositoryRepository from "../repositories/RepositoryRepository.js";
import { ImpactEngine } from "../impact-engine/ImpactEngine.js";
import { RiskEngine } from "../risk-engine/RiskEngine.js";

class RiskService {
  async analyze(repositoryId, fileId, userId) {
    const repository = await RepositoryRepository.findById(repositoryId);

    if (!repository) {
      const error = new Error("Repository not found.");
      error.statusCode = 404;
      throw error;
    }

    if (repository.owner.toString() !== userId.toString()) {
      const error = new Error("You are not authorized to analyze this repository.");
      error.statusCode = 403;
      throw error;
    }

    const graph = repository.scanAnalysis?.graph;

    if (!graph?.nodes || !graph?.edges) {
      const error = new Error("Dependency graph not found. Scan the repository first.");
      error.statusCode = 400;
      throw error;
    }

    const selectedNode = graph.nodes.find(
      (node) => node.id === fileId
    );

    if (!selectedNode) {
      const error = new Error("Selected file does not exist in the dependency graph.");
      error.statusCode = 404;
      throw error;
    }

    const impactResult = ImpactEngine.analyze(fileId, graph);
    const riskResult = RiskEngine.analyze(impactResult);

    return {
      repositoryId,
      target: {
        id: selectedNode.id,
        name: selectedNode.label || path.basename(selectedNode.id),
      },
      ...riskResult,
      affectedFiles: impactResult.affectedFiles.map((filePath) => ({
        id: filePath,
        name: path.basename(filePath),
      })),
    };
  }
}

export default new RiskService();
