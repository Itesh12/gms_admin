import { apiAuth as api } from './api';

export interface Category {
    _id: string;
    name: string;
    image?: string;
    sequenceNumber?: number;
    isActive: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export const categoriesService = {
    getAll: async (params?: { page?: number; limit?: number; search?: string; isActive?: boolean; isPaginated?: boolean }) => {
        const response = await api.get('/category', { params });
        return response.data;
    },
    getById: async (id: string) => {
        const response = await api.get(`/category/${id}`);
        return response.data.data;
    },
    create: async (data: Partial<Category>) => {
        const payload: any = { ...data };
        if (payload.image !== undefined) {
            payload.img = payload.image;
        }
        delete payload.image;
        delete payload._id;
        delete (payload as any).id;
        delete payload.createdAt;
        delete payload.updatedAt;
        delete (payload as any).createdBy;
        delete (payload as any).updatedBy;
        delete (payload as any).__v;

        // Let the backend auto-calculate the sequence number on create if none is specifically provided.
        if (payload.sequenceNumber === 0) {
            delete payload.sequenceNumber;
        }

        const response = await api.post('/category', payload);
        return response.data.data;
    },
    update: async (id: string, data: Partial<Category>) => {
        const payload: any = { ...data };
        if (payload.image) {
            payload.img = payload.image;
        } else if (payload.image === '') {
            payload.img = '';
        }
        delete payload.image;
        delete payload._id;
        delete (payload as any).id;
        delete payload.createdAt;
        delete payload.updatedAt;
        delete (payload as any).createdBy;
        delete (payload as any).updatedBy;
        delete (payload as any).__v;

        // Strip undefined or auto-gen fields during update to prevent strict Joi failures
        if (!payload.sequenceNumber) delete payload.sequenceNumber;
        if (!payload.name) delete payload.name;

        const response = await api.put(`/category/${id}`, payload);
        return response.data.data;
    },
    updateSequence: async (data: { categoryId: string; sequenceNumber: number }[]) => {
        const response = await api.put('/category/sequenceNumber', { categories: data });
        return response.data.data;
    },
    delete: async (id: string) => {
        const response = await api.delete(`/category/${id}`);
        return response.data;
    }
};
