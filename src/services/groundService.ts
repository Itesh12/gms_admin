import { apiAuth } from './api';
import { GroundPolicy } from '@/types/ground';

export interface Ground {
    id: string;
    name: string;
    subtitle?: string;
    description?: string;
    location?: string;
    address1: string;
    latitude?: string;
    longitude?: string;
    city: string;
    state: string;
    zipcode: string;
    country: string;
    mobile?: string;
    email: string;
    status: string;
    coverImage?: string;
    owner: string;
    createdAt?: string;

    // New Data Parity Fields
    distance?: number;
    rating?: number;
    totalRatings?: number;
    images?: { image: string; isActive: boolean }[];
}

export interface Facility {
    id: string;
    facilities: string[];
}



export interface Review {
    id: string;
    userId: {
        id: string;
        name: string;
        profilePicture?: string;
    };
    rating: number;
    message: string;
    createdAt: string;
}

interface GroundListResponse {
    status?: boolean;
    success?: boolean;
    message: string;
    data: Ground[];
}

export interface GroundCategory {
    id: string;
    groundId: string;
    name: string; // e.g., 'Turf A', 'Box Cricket Level 1'
    hourlyPricing: number;
    size?: string;
    turfType?: 'Grass' | 'Artificial' | 'Mud' | 'Indoor';
    status: 'Active' | 'Under Maintenance';

    // Config fields
    slotDuration?: number;
    dayToAllowUserCanBook?: number;
    isRescheduleEnabled?: boolean;
    rescheduleBefore?: number;
    workingDay?: any[];
}

export const groundService = {
    getAllGrounds: async (): Promise<Ground[]> => {
        try {
            const response = await apiAuth.get<GroundListResponse>('/groundRegistration');
            // The API response might wrap the array in data or data.data depending on pagination
            const data = response.data;
            if (data && data.data && Array.isArray(data.data)) {
                return data.data;
            } else if (Array.isArray(data)) {
                return data as unknown as Ground[];
            }
            return [];
        } catch (error) {
            console.error('Failed to fetch grounds:', error);
            return [];
        }
    },
    deleteGround: async (id: string): Promise<boolean> => {
        try {
            await new Promise(resolve => setTimeout(resolve, 800)); // Simulated delay
            // await apiAuth.delete(`/groundRegistration/${id}`);
            return true;
        } catch (error) {
            console.error(`Failed to delete ground ${id}:`, error);
            return false;
        }
    },
    getGroundCategories: async (groundId: string): Promise<GroundCategory[]> => {
        try {
            const response = await apiAuth.get(`/groundHasCategories?groundId=${groundId}`);
            const data = response.data;
            const items = data?.data?.data || data?.data || data || [];

            return items.map((item: any) => {
                // Determine turfType from name/category or fallback
                let turfType: 'Grass' | 'Artificial' | 'Mud' | 'Indoor' = 'Artificial';
                if (item.categoryId?.name?.toLowerCase().includes('indoor')) turfType = 'Indoor';
                else if (item.categoryId?.name?.toLowerCase().includes('grass')) turfType = 'Grass';
                else if (item.categoryId?.name?.toLowerCase().includes('mud')) turfType = 'Mud';

                // Find pricing from workingDay array
                let hourlyPricing = 0;
                if (item.workingDay && item.workingDay.length > 0) {
                    const firstDay = item.workingDay[0];
                    if (firstDay.prices && firstDay.prices.length > 0) {
                        hourlyPricing = firstDay.prices[0].typeWisePrice;
                    }
                }

                return {
                    id: item.id || item._id,
                    groundId: item.groundId?.id || item.groundId?._id || item.groundId || groundId,
                    name: item.categoryId?.name || item.name || 'Unnamed Pitch',
                    hourlyPricing: hourlyPricing,
                    size: 'Standard', // Extend API to include size if needed
                    turfType,
                    status: item.isActive ? 'Active' : 'Under Maintenance',

                    // Config fields
                    slotDuration: item.slotDuration || 60,
                    dayToAllowUserCanBook: item.dayToAllowUserCanBook || 7,
                    isRescheduleEnabled: item.isRescheduleEnabled || false,
                    rescheduleBefore: item.rescheduleBefore || 24,
                    workingDay: item.workingDay || []
                };
            });

        } catch (error) {
            console.error(`Failed to fetch categories for ground ${groundId}:`, error);
            return [];
        }
    },
    addGroundCategory: async (groundId: string, payload: any): Promise<GroundCategory | null> => {
        try {
            const response = await apiAuth.post('/groundHasCategories', {
                ...payload,
                groundId
            });
            const data = response.data?.data || response.data;
            return data;
        } catch (error) {
            console.error(`Failed to add category to ground ${groundId}:`, error);
            throw error;
        }
    },
    getGroundFacilities: async (groundId: string): Promise<string[]> => {
        try {
            const response = await apiAuth.get(`/groundHasFacilities`, {
                params: { groundId, isPaginated: false }
            });
            console.log('DEBUG: Full Facility Response:', response.data);
            const data = response.data;
            const records = data?.data?.data || data?.data || data || [];

            // Expected either a record object with facilities array, or an array of items
            const item = Array.isArray(records) ? records[0] : (records.facilities ? records : records);

            if (!item) return [];

            // The structure could be records[0].facilities[] or records[] where records are facilities
            const facilityList = Array.isArray(item.facilities) ? item.facilities :
                (Array.isArray(item) ? item : []);

            return facilityList.map((f: any) => {
                if (typeof f === 'string') return f;
                if (typeof f === 'object' && f !== null) {
                    return f.name || f.title || f.facilityId?.name || f.id || JSON.stringify(f);
                }
                return String(f);
            });
        } catch (error) {
            console.error(`Failed to fetch facilities for ground ${groundId}:`, error);
            return [];
        }
    },
    getGroundPolicies: async (groundId: string): Promise<GroundPolicy[]> => {
        try {
            const response = await apiAuth.get(`/groundPolicy`, {
                params: { groundId, isPaginated: false }
            });
            const data = response.data;
            const records = data?.data?.data || data?.data || data || [];
            return Array.isArray(records) ? records : (records ? [records] : []);
        } catch (error) {
            console.error(`Failed to fetch policies for ground ${groundId}:`, error);
            return [];
        }
    },
    getGroundReviews: async (groundId: string): Promise<Review[]> => {
        try {
            const response = await apiAuth.get(`/testimonial`, {
                params: { groundId, isPaginated: false }
            });
            const data = response.data;
            const records = data?.data?.data || data?.data || data || [];
            return Array.isArray(records) ? records : (records ? [records] : []);
        } catch (error) {
            console.error(`Failed to fetch reviews for ground ${groundId}:`, error);
            return [];
        }
    },
    updateGroundFacilities: async (groundId: string, facilities: string[]): Promise<boolean> => {
        try {
            // First, find the existing facility record for this ground
            const response = await apiAuth.get(`/groundHasFacilities`, {
                params: { groundId, isPaginated: false }
            });
            const records = response.data?.data?.data || response.data?.data || response.data || [];
            const existingRecord = Array.isArray(records) ? records[0] : (records.facilities ? records : null);

            if (existingRecord && (existingRecord.id || existingRecord._id)) {
                const recordId = existingRecord.id || existingRecord._id;
                console.log('Updating existing facilities for ID:', recordId, facilities);
                await apiAuth.put(`/groundHasFacilities/${recordId}`, {
                    facilities
                });
            } else {
                // If no record exists, create a new one
                console.log('Creating new facilities record', facilities);
                await apiAuth.post(`/groundHasFacilities`, {
                    groundId,
                    facilities
                });
            }
            return true;
        } catch (error) {
            console.error(`Failed to update facilities for ground ${groundId}:`, error);
            return false;
        }
    },
    addGroundPolicy: async (policy: Partial<GroundPolicy>): Promise<boolean> => {
        try {
            await apiAuth.post(`/groundPolicy`, policy);
            return true;
        } catch (error) {
            console.error(`Failed to add policy:`, error);
            return false;
        }
    },
    updateGroundPolicy: async (id: string, policy: Partial<GroundPolicy>): Promise<boolean> => {
        try {
            await apiAuth.put(`/groundPolicy/${id}`, policy);
            return true;
        } catch (error) {
            console.error(`Failed to update policy ${id}:`, error);
            return false;
        }
    },
    deleteGroundPolicy: async (id: string): Promise<boolean> => {
        try {
            await apiAuth.delete(`/groundPolicy/${id}`);
            return true;
        } catch (error) {
            console.error(`Failed to delete policy ${id}:`, error);
            return false;
        }
    },
    createGround: async (ground: Partial<Ground>): Promise<Ground | null> => {
        try {
            const response = await apiAuth.post<any>('/groundRegistration', ground);
            return (response.data?.data || response.data) as Ground;
        } catch (error) {
            console.error('Failed to create ground:', error);
            return null;
        }
    },
    updateGround: async (id: string, ground: Partial<Ground>): Promise<Ground | null> => {
        try {
            const response = await apiAuth.put<any>(`/groundRegistration/${id}`, ground);
            return (response.data?.data || response.data) as Ground;
        } catch (error) {
            console.error(`Failed to update ground ${id}:`, error);
            return null;
        }
    },
    updateGroundCategory: async (id: string, payload: any): Promise<boolean> => {
        try {
            await apiAuth.put(`/groundHasCategories/${id}`, payload);
            return true;
        } catch (error: any) {
            console.error(`Failed to update ground category ${id}:`, error);
            if (error.response?.data) {
                console.error("Backend Error Details:", error.response.data);
            }
            throw error;
        }
    }
};
