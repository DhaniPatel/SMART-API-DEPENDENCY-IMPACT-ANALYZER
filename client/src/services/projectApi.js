import { apiClient } from "./apiClient";

const BASE = "/projects";

export const getProjects = () => apiClient.get(BASE);

export const getProject = (id) =>
    apiClient.get(`${BASE}/${id}`);

export const createProject = (data) =>
    apiClient.post(BASE, data);

export const updateProject = (id, data) =>
    apiClient.put(`${BASE}/${id}`, data);

export const deleteProject = (id) =>
    apiClient.delete(`${BASE}/${id}`);