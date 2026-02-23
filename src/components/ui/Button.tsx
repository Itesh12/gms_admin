import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
    variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
    children?: React.ReactNode;
}

export function Button({
    className,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    children,
    disabled,
    ...props
}: ButtonProps) {
    const baseStyles = "inline-flex items-center justify-center rounded-xl font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent disabled:opacity-50 disabled:pointer-events-none";

    const variants = {
        primary: "bg-emerald-500 text-black hover:bg-emerald-400 font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200",
        secondary: "bg-white/10 border border-white/5 text-white hover:bg-white/20 hover:border-white/10 shadow-sm transition-all duration-200",
        outline: "border border-white/20 text-slate-300 hover:bg-white/5 hover:border-white/30 focus:ring-slate-500",
        danger: "bg-rose-500 text-white font-bold hover:bg-rose-600 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200",
        ghost: "text-slate-400 hover:bg-white/5 hover:text-white focus:ring-slate-500",
    };

    const sizes = {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-6 text-base",
        lg: "h-14 px-8 text-lg",
    };

    return (
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            className={cn(baseStyles, variants[variant], sizes[size], className)}
            disabled={isLoading || disabled}
            {...props}
        >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {children}
        </motion.button>
    );
}
