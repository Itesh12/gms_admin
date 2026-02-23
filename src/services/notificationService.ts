import { apiAuth as api } from './api';

export interface Notification {
    _id: string;
    userId?: string;
    title?: string;
    message: string;
    isRead: boolean;
    type?: string;
    createdAt?: string;
    updatedAt?: string;
}

export const notificationService = {
    getAll: async (params?: { page?: number; limit?: number; search?: string }) => {
        const response = await api.get('/userHasNotification', { params });
        return response.data;
    },
    getById: async (id: string) => {
        const response = await api.get(`/userHasNotification/${id}`);
        return response.data.data;
    },
    broadcast: async (data: { title: string; body: string; data?: Record<string, string> }) => {
        const response = await api.post('/userHasNotification/broadcast', data);
        return response.data;
    },
    update: async (id: string, data: Partial<Notification>) => {
        const payload = { ...data };
        delete payload._id;
        delete (payload as any).id;
        delete payload.createdAt;
        delete payload.updatedAt;
        delete (payload as any).createdBy;
        delete (payload as any).updatedBy;
        delete (payload as any).__v;
        const response = await api.put(`/userHasNotification/${id}`, payload);
        return response.data.data;
    }
};
