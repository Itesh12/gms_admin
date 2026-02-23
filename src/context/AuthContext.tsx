'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { authService } from '@/services/authService';
import { User } from '@/types/auth';

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    loginSession: () => void;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        // Check initial auth state
        const checkAuth = () => {
            const isAuth = authService.isAuthenticated();
            const currentUser = authService.getCurrentUser();

            setIsAuthenticated(isAuth);
            setUser(currentUser);
            setIsLoading(false);

            // Redirect logic based on auth state and current path
            if (!isAuth && !pathname.startsWith('/login')) {
                router.push('/login');
            } else if (isAuth && pathname === '/login') {
                router.push('/dashboard');
            }
        };

        checkAuth();
    }, [pathname, router]);

    const loginSession = () => {
        const isAuth = authService.isAuthenticated();
        const currentUser = authService.getCurrentUser();
        setIsAuthenticated(isAuth);
        setUser(currentUser);
        router.push('/dashboard');
    };

    const logout = () => {
        authService.logout();
        setIsAuthenticated(false);
        setUser(null);
        router.push('/login');
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, loginSession, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
