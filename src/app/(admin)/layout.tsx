import React, { ReactNode } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import AuthGuard from '@/components/layout/AuthGuard';

export default function DashboardLayout({ children }: { children: ReactNode }) {
    return (
        <AuthGuard>
            <AdminLayout>
                {children}
            </AdminLayout>
        </AuthGuard>
    );
}
