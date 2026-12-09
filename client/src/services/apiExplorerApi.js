
import { apiClient } from "./apiClient";

export const getApiEndpoints = (repositoryId) =>
  apiClient.get(`/api-explorer/${repositoryId}`);
