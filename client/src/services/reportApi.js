
import { apiClient } from "./apiClient";

export const generateReport = (repositoryId, fileId = null) =>
  apiClient.get(`/reports/${repositoryId}`, {
    params: fileId ? { fileId } : {},
  });
