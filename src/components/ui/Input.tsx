import React, { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    icon?: LucideIcon;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className, label, error, icon: Icon, ...props }, ref) => {
        return (
            <div className="w-full flex flex-col gap-1.5">
                {label && (
                    <label className="text-sm font-medium text-slate-300 ml-1">
                        {label}
                    </label>
                )}
                <div className="relative">
                    {Icon && (
                        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                            <Icon size={18} />
                        </div>
                    )}
                    <input
                        ref={ref}
                        className={cn(
                            "flex w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white transition-all placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 disabled:cursor-not-allowed disabled:opacity-50",
                            Icon && "pl-11",
                            error && "border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20 bg-rose-500/5",
                            className
                        )}
                        {...props}
                    />
                </div>
                {error && <p className="text-sm text-rose-500 ml-1">{error}</p>}
            </div>
        );
    }
);

Input.displayName = 'Input';
