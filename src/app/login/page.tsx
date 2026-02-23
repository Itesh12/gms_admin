'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Lock, Mail, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import { authService } from '@/services/authService';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function LoginPage() {
    const router = useRouter();
    const { loginSession } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await authService.login({ email, password });
            if (response.success && response.data?.accessToken) {
                loginSession();
            } else {
                setError(response.message || 'Verification failed. Please check your credentials.');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'A secure connection could not be established.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6 relative overflow-hidden">
            {/* Immersive Background Gradients */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-500/10 blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-5%] right-[-5%] w-[30%] h-[30%] rounded-full bg-blue-500/5 blur-[100px]" />
                <div className="absolute top-[20%] right-[15%] w-[20%] h-[20%] rounded-full bg-purple-500/5 blur-[80px]" />
            </div>

            {/* Subtle Grid Pattern overlay */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none mix-blend-overlay" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="w-full max-w-[480px] z-10"
            >
                {/* Branding Section */}
                <div className="text-center mb-12">
                    <motion.div
                        initial={{ scale: 0.8, rotate: -10 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ duration: 0.6, delay: 0.2, type: "spring" }}
                        className="inline-flex items-center justify-center w-20 h-20 rounded-[28px] bg-[#111] border border-white/5 shadow-2xl mb-8 relative group"
                    >
                        <div className="absolute inset-0 bg-emerald-500/20 blur-xl group-hover:bg-emerald-500/30 transition-all duration-500 rounded-full" />
                        <ShieldCheck size={40} className="text-emerald-400 relative z-10 drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]" />
                    </motion.div>

                    <h1 className="text-5xl md:text-6xl font-black text-white tracking-tighter drop-shadow-sm uppercase leading-[0.85] mb-4">
                        Admin <br />
                        <span className="text-emerald-500">Access</span>
                    </h1>
                    <p className="text-slate-500 font-bold tracking-widest text-[10px] uppercase mt-4 flex items-center justify-center gap-3">
                        <span className="w-8 h-px bg-white/10" />
                        Secure Terminal v2.0
                        <span className="w-8 h-px bg-white/10" />
                    </p>
                </div>

                <Card className="bg-[#0A0A0A]/40 border-white/5 backdrop-blur-[40px] p-10 rounded-[48px] shadow-3xl relative overflow-hidden group">
                    {/* Inner highlight */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl pointer-events-none" />

                    <form onSubmit={handleLogin} className="space-y-8 relative z-10">
                        <AnimatePresence mode="wait">
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="p-5 rounded-2xl bg-rose-500/5 border border-rose-500/20 text-rose-400 text-[11px] font-black uppercase tracking-widest"
                                >
                                    {error}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-emerald-500 uppercase tracking-widest ml-1">Authentication ID</label>
                                <Input
                                    type="email"
                                    placeholder="admin@gms.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    icon={Mail}
                                    required
                                    className="bg-white/[0.03] border-white/5 text-white h-14 rounded-2xl transition-all focus:border-emerald-500/30 focus:bg-white/[0.05] font-bold tracking-tight"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-emerald-500 uppercase tracking-widest ml-1">Secure Passkey</label>
                                <Input
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    icon={Lock}
                                    required
                                    className="bg-white/[0.03] border-white/5 text-white h-14 rounded-2xl transition-all focus:border-emerald-500/30 focus:bg-white/[0.05] font-bold tracking-tight"
                                />
                            </div>
                        </div>

                        <div className="pt-2">
                            <Button
                                type="submit"
                                disabled={loading}
                                className={cn(
                                    "w-full h-16 rounded-[24px] bg-emerald-500 text-black hover:bg-emerald-400 font-black uppercase tracking-[0.25em] text-xs shadow-[0_0_30px_rgba(16,185,129,0.2)] hover:shadow-[0_0_40px_rgba(16,185,129,0.4)] active:scale-[0.98] transition-all group overflow-hidden relative",
                                    loading && "opacity-80"
                                )}
                            >
                                <span className="relative z-10 flex items-center justify-center gap-3">
                                    {loading ? (
                                        <>
                                            <div className="w-5 h-5 border-4 border-black/20 border-t-black rounded-full animate-spin" />
                                            Authenticating
                                        </>
                                    ) : (
                                        <>
                                            Initialize Session
                                            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </span>
                            </Button>
                        </div>

                        <div className="text-center pt-2">
                            <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest flex items-center justify-center gap-2">
                                <Sparkles size={10} className="text-emerald-500/30" />
                                Protected by GMS Security Infrastructure
                            </p>
                        </div>
                    </form>
                </Card>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="text-center mt-12 text-[10px] font-black text-slate-700 uppercase tracking-[0.4em] pointer-events-none"
                >
                    &copy; 2026 Get My Sport • Global Systems
                </motion.p>
            </motion.div>
        </div>
    );
}
