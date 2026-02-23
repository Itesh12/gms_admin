import React, { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface CardProps {
    children: ReactNode;
    className?: string;
    style?: React.CSSProperties;
    onClick?: () => void;
}

export function Card({ children, className, style, onClick }: CardProps) {
    return (
        <div
            onClick={onClick}
            style={style}
            className={cn(
                "glass-panel rounded-2xl p-6 relative group overflow-hidden",
                onClick && "cursor-pointer hover:shadow-emerald-500/10 hover:border-emerald-500/20 transition-all duration-300",
                className
            )}
        >
            {/* Subtle inner highlight */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
}
