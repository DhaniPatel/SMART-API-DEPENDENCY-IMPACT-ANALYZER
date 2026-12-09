import { apiClient } from "./apiClient";

export const uploadRepository = (formData) =>
  apiClient.post("/repositories/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

export const getRepositories = (projectId) =>
  apiClient.get(`/repositories/${projectId}`);