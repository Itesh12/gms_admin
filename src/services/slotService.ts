import { apiAuth } from './api';

export interface Slot {
    id: string;
    groundHasCategoryId: string;
    date: string | Date;
    startTime: string | Date;
    endTime: string | Date;
    price: number;
    isBooked: boolean;
    isActive: boolean;
}

export const slotService = {
    getSlotsByCategoryAndDate: async (groundHasCategoryId: string, date: string): Promise<Slot[]> => {
        try {
            const response = await apiAuth.get<any>(`/slot`, {
                params: {
                    groundHasCategoryId,
                    date
                }
            });
            return response.data?.data?.rows || response.data?.data || [];
        } catch (error) {
            console.error('Failed to fetch slots:', error);
            return [];
        }
    },

    getSlotsByGroundAndDate: async (groundId: string, date: string): Promise<Slot[]> => {
        // This seems to be used by the global slots page
        try {
            // Note: The backend seems to use groundHasCategoryId in the slot model, 
            // so finding by groundId might require a different approach or multiple calls.
            // For now, let's keep it compatible with existing usage if possible.
            const response = await apiAuth.get<any>(`/slot`, {
                params: {
                    date
                }
            });
            return response.data?.data?.rows || response.data?.data || [];
        } catch (error) {
            console.error('Failed to fetch slots by ground:', error);
            return [];
        }
    },

    autoGenerateSlots: async (groundHasCategoryId: string): Promise<boolean> => {
        try {
            await apiAuth.post(`/slot/auto-generation-slot`, {
                groundHasCategoryId
            });
            return true;
        } catch (error) {
            console.error('Failed to auto-generate slots:', error);
            throw error;
        }
    },

    createSlot: async (payload: any): Promise<boolean> => {
        try {
            await apiAuth.post(`/slot`, payload);
            return true;
        } catch (error) {
            console.error('Failed to create custom slot:', error);
            throw error;
        }
    },

    deleteSlot: async (id: string): Promise<boolean> => {
        try {
            await apiAuth.delete(`/slot/${id}`);
            return true;
        } catch (error) {
            console.error('Failed to delete slot:', error);
            throw error;
        }
    }
};
