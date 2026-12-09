
import { apiClient } from "./apiClient";

// Analyze files affected by a selected file
export const analyzeImpact = (repositoryId, fileId) =>
  apiClient.get(`/impact/${repositoryId}`, {
    params: { fileId },
  });

// Calculate risk for a selected file
export const analyzeRisk = (repositoryId, fileId) =>
  apiClient.get(`/risk/${repositoryId}`, {
    params: { fileId },
  });
