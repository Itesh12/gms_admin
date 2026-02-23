import { apiAuth } from './api';

export interface UserDetail {
    id: string;
    name: string;
    email: string;
    phone?: string;
    isActive: boolean;
    isAdmin: boolean;
    isBlocked: boolean;
    isGroundOwner?: boolean;
    address?: string;
    gender?: string;
    dateOfBirth?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
    profilePicture?: string;
    createdAt?: string;
}

interface UserListResponse {
    status?: boolean;
    success?: boolean;
    message: string;
    data: UserDetail[];
}

export const userService = {
    getAllUsers: async (): Promise<UserDetail[]> => {
        try {
            const response = await apiAuth.get<UserListResponse>('/users');
            const data = response.data;
            if (data && data.data && Array.isArray(data.data)) {
                return data.data;
            } else if (Array.isArray(data)) {
                return data as unknown as UserDetail[];
            }
            return [];
        } catch (error) {
            console.error('Failed to fetch users:', error);
            return [];
        }
    },

    createUser: async (userData: Partial<UserDetail>): Promise<UserDetail | null> => {
        try {
            // Using registerUser endpoint which appears to be the standard way based on routes
            const response = await apiAuth.post('/users/registerUser', userData);
            return (response.data?.data || response.data) as UserDetail;
        } catch (error) {
            console.error('Failed to create user:', error);
            throw error;
        }
    },

    updateUser: async (id: string, userData: Partial<UserDetail>): Promise<UserDetail | null> => {
        try {
            const response = await apiAuth.put(`/users/${id}`, userData);
            return (response.data?.data || response.data) as UserDetail;
        } catch (error) {
            console.error(`Failed to update user ${id}:`, error);
            throw error;
        }
    }
};
