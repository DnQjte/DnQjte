import api from './api';
import { Project, ApiResponse, PaginatedResponse } from '@/types';

export const projectService = {
  async getAll(page: number = 1, limit: number = 10): Promise<PaginatedResponse<Project>> {
    const response = await api.get(`/projects?page=${page}&limit=${limit}`);
    return response.data;
  },

  async getById(id: string): Promise<Project> {
    const response = await api.get(`/projects/${id}`);
    return response.data.data;
  },

  async create(data: Partial<Project>): Promise<Project> {
    const response = await api.post('/projects', data);
    return response.data.data;
  },

  async update(id: string, data: Partial<Project>): Promise<Project> {
    const response = await api.put(`/projects/${id}`, data);
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/projects/${id}`);
  },

  async getStats(id: string) {
    const response = await api.get(`/projects/${id}/stats`);
    return response.data.data;
  },
};
