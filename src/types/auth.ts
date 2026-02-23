export interface User {
    id: string;
    name?: string;
    email: string;
    role?: string;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    statusCode: number;
    data?: {
        accessToken: string;
        refreshToken: string;
        safeUser: User;
    };
}

export interface LoginCredentials {
    email: string;
    password?: string; // adjust based on actual API
}
