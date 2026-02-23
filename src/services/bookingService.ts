import { apiAuth } from './api';

export interface Booking {
    id: string;
    groundHasCategoryId: string;
    userId: string;
    date: Date;
    totalAmount: number;
    status: string;
    createdAt?: Date;
}

interface BookingListResponse {
    status?: boolean;
    success?: boolean;
    message: string;
    data: Booking[];
}

export const bookingService = {
    getAllBookings: async (): Promise<Booking[]> => {
        try {
            const response = await apiAuth.get<BookingListResponse>('/booking');
            const data = response.data;
            if (data && data.data && Array.isArray(data.data)) {
                return data.data;
            } else if (Array.isArray(data)) {
                return data as unknown as Booking[];
            }
            return [];
        } catch (error) {
            console.error('Failed to fetch bookings:', error);
            return [];
        }
    },

    updateBookingStatus: async (bookingId: string, status: string) => {
        try {
            const response = await apiAuth.put(`/booking/${bookingId}`, { status });
            return response.data;
        } catch (error) {
            console.error('Failed to update booking status:', error);
            throw error;
        }
    }
};
