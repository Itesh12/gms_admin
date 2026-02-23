import { apiAuth as api } from './api';

export interface PrivacyPolicy {
    id: string;
    text: string;
    createdAt?: string;
    updatedAt?: string;
}

export const privacyPolicyService = {
    getAll: async () => {
        const response = await api.get('/privacyPolicy');
        return response.data.data;
    },
    create: async (data: { text: string }) => {
        const response = await api.post('/privacyPolicy', data);
        return response.data.data;
    },
    update: async (id: string, data: { text: string }) => {
        const response = await api.put(`/privacyPolicy/${id}`, data);
        return response.data.data;
    }
};
