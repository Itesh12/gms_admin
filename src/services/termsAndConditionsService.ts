import { apiAuth as api } from './api';

export interface TermsAndConditions {
    id: string;
    text: string;
    createdAt?: string;
    updatedAt?: string;
}

export const termsAndConditionsService = {
    getAll: async () => {
        const response = await api.get('/termsAndConditions');
        return response.data.data;
    },
    create: async (data: { text: string }) => {
        const response = await api.post('/termsAndConditions', data);
        return response.data.data;
    },
    update: async (id: string, data: { text: string }) => {
        const response = await api.put(`/termsAndConditions/${id}`, data);
        return response.data.data;
    }
};
