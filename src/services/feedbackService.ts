import { apiAuth as api } from './api';

export interface FeedBack {
    _id: string;
    userId?: string;
    groundId?: string;
    rating?: number;
    title?: string;
    message: string;
    isActive: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export const feedbackService = {
    getAll: async (params?: { page?: number; limit?: number; search?: string; userId?: string }) => {
        const response = await api.get('/feedBack', { params });
        return response.data;
    },
    getById: async (id: string) => {
        const response = await api.get(`/feedBack/${id}`);
        return response.data.data;
    },
    create: async (data: Partial<FeedBack>) => {
        const payload = { ...data };
        delete payload._id;
        delete (payload as any).id;
        delete payload.createdAt;
        delete payload.updatedAt;
        delete (payload as any).createdBy;
        delete (payload as any).updatedBy;
        delete (payload as any).__v;
        const response = await api.post('/feedBack', payload);
        return response.data.data;
    },
    update: async (id: string, data: Partial<FeedBack>) => {
        const payload = { ...data };
        delete payload._id;
        delete (payload as any).id;
        delete payload.createdAt;
        delete payload.updatedAt;
        delete (payload as any).createdBy;
        delete (payload as any).updatedBy;
        delete (payload as any).__v;
        const response = await api.put(`/feedBack/${id}`, payload);
        return response.data.data;
    }
    // Delete is currently commented out in the backend route
};
