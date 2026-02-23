import { apiAuth as api } from './api';

export interface Banner {
    _id: string;
    title: string;
    subTitle?: string;
    groundId?: string;
    sports?: string[];
    type: 'HOME' | 'DETAILS' | 'OTHER';
    bannerLocation?: string;
    state?: string;
    city?: string;
    image?: string;
    isActive: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export const bannerService = {
    getAll: async (params?: { page?: number; limit?: number; type?: string; title?: string }) => {
        const response = await api.get('/banner', { params });
        return response.data;
    },
    getById: async (id: string) => {
        const response = await api.get(`/banner/${id}`);
        return response.data.data;
    },
    create: async (data: Partial<Banner>) => {
        const payload = { ...data };
        delete payload._id;
        delete (payload as any).id;
        delete payload.createdAt;
        delete payload.updatedAt;
        delete (payload as any).createdBy;
        delete (payload as any).updatedBy;
        delete (payload as any).__v;
        const response = await api.post('/banner', payload);
        return response.data.data;
    },
    update: async (id: string, data: Partial<Banner>) => {
        const payload = { ...data };
        delete payload._id;
        delete (payload as any).id;
        delete payload.createdAt;
        delete payload.updatedAt;
        delete (payload as any).createdBy;
        delete (payload as any).updatedBy;
        delete (payload as any).__v;
        const response = await api.put(`/banner/${id}`, payload);
        return response.data.data;
    },
    delete: async (id: string) => {
        const response = await api.delete(`/banner/${id}`);
        return response.data;
    }
};
