import { apiClient } from "./apiClient";

export const startScan = (repositoryId) =>
    apiClient.post(
        `/scanner/start/${repositoryId}`
    );