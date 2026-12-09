
import RepositoryRepository from "../repositories/RepositoryRepository.js";
import { AppError } from "../utils/AppError.js";
import { ImpactEngine } from "../impact-engine/ImpactEngine.js";
import { RiskEngine } from "../risk-engine/RiskEngine.js";

const ReportService = Object.freeze({
  async generate(repositoryId, userId, fileId = null) {
    const repository = await RepositoryRepository.findById(repositoryId);

    if (!repository) {
      throw new AppError("Repository not found.", 404);
    }

    if (repository.owner.toString() !== userId) {
      throw new AppError("You are not authorized to access this repository.", 403);
    }

    if (repository.scanStatus !== "SCANNED") {
      throw new AppError("Repository must be scanned before generating a report.", 400);
    }

    const scanAnalysis = repository.scanAnalysis || {};
    const graph = scanAnalysis.graph || {};
    const nodes = Array.isArray(graph.nodes) ? graph.nodes : [];
    const edges = Array.isArray(graph.edges) ? graph.edges : [];
    const apiEndpoints = Array.isArray(scanAnalysis.apiEndpoints)
      ? scanAnalysis.apiEndpoints
      : [];

    const graphStatistics = {
      totalNodes: nodes.length,
      totalEdges: edges.length,
    };

    let impactAnalysis = null;
    let riskAnalysis = null;

    if (fileId) {
      const targetExists = nodes.some(
        (node) => String(node.id) === String(fileId)
      );

      if (!targetExists) {
        throw new AppError("Selected file was not found in the dependency graph.", 404);
      }

      impactAnalysis = ImpactEngine.analyze(fileId, graph);
      riskAnalysis = RiskEngine.analyze(impactAnalysis);
    }

    const recommendations = [];

    if (nodes.length === 0) {
      recommendations.push("No dependency graph nodes were found. Review the repository scan.");
    }

    if (edges.length === 0) {
      recommendations.push("No dependencies were detected in the scanned repository.");
    }

    if (apiEndpoints.length === 0) {
      recommendations.push("No API endpoints were detected. Verify route discovery.");
    }

    if (riskAnalysis) {
      if (riskAnalysis.riskLevel === "CRITICAL" || riskAnalysis.riskLevel === "HIGH") {
        recommendations.push("Perform thorough regression testing before modifying this file.");
      } else if (riskAnalysis.riskLevel === "MEDIUM") {
        recommendations.push("Review dependent files and perform integration testing.");
      } else {
        recommendations.push("The selected file has low dependency impact. Perform standard testing.");
      }
    }

    if (recommendations.length === 0) {
      recommendations.push("Repository analysis completed. Review dependencies before making structural changes.");
    }

    return {
      repository: {
        id: repository._id,
        fileName: repository.fileName,
        uploadType: repository.uploadType,
        githubUrl: repository.githubUrl,
        status: repository.status,
        scanStatus: repository.scanStatus,
        createdAt: repository.createdAt,
        updatedAt: repository.updatedAt,
      },
      scanSummary: repository.scanSummary,
      graphStatistics,
      graphNodes: nodes.map((node) => ({
  id: node.id,
  name: node.name || node.id,
})),
      apiEndpoints,
      impactAnalysis,
      riskAnalysis,
      recommendations,
    };
  },
});

export default ReportService;
