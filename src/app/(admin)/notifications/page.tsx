'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService, Notification } from '@/services/notificationService';
import { Button } from '@/components/ui/Button';
import { Loader2, Bell, BellRing, Send, CheckCircle2, Megaphone, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function NotificationsPage() {
    const queryClient = useQueryClient();
    const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');

    // --- Fetching ---
    const { data: responseData, isLoading } = useQuery({
        queryKey: ['notifications'],
        queryFn: () => notificationService.getAll({ limit: 100 }), // Fetching latest notifications
    });

    const notifications: Notification[] = responseData?.data || responseData?.userHasNotifications || responseData || [];

    const broadcastMutation = useMutation({
        mutationFn: async () => {
            return notificationService.broadcast({ title, body });
        },
        onSuccess: () => {
            toast.success('Broadcast sent successfully!');
            setIsBroadcastModalOpen(false);
            setTitle('');
            setBody('');
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to send broadcast');
        }
    });

    return (
        <div className="min-h-screen bg-[#050505] -mt-10 -mx-4 md:-mx-8 pb-32 px-4 md:px-8 xl:px-12 pt-16">
            <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 mt-12">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                                <BellRing size={20} className="text-indigo-500" />
                            </div>
                            <span className="text-indigo-400 font-black text-xs uppercase tracking-[0.3em]">Engagement</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter drop-shadow-sm uppercase leading-[0.9]">
                            Notifications
                        </h1>
                    </div>
                    <Button
                        onClick={() => setIsBroadcastModalOpen(true)}
                        className="bg-indigo-500 hover:bg-indigo-600 text-white shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] transition-all shrink-0 px-6 py-4 rounded-xl font-bold flex items-center gap-2"
                    >
                        <Megaphone size={18} />
                        New Broadcast
                    </Button>
                </div>

                {/* Notifications Feed */}
                <div className="bg-[#0A0A0A]/90 backdrop-blur-3xl border border-white/5 rounded-[40px] shadow-3xl p-6 md:p-10 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl -z-10" />

                    <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-6">
                        <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
                            <Bell size={24} className="text-indigo-500" />
                            Recent Broadcasts
                        </h2>
                    </div>

                    {isLoading ? (
                        <div className="flex items-center justify-center py-32">
                            <Loader2 className="w-8 h-8 animate-spin text-slate-500" />
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center bg-white/[0.02] border border-white/5 rounded-[32px]">
                            <Bell className="w-16 h-16 text-slate-600 mb-6" />
                            <h3 className="text-2xl font-black text-white tracking-tight mb-2">No Notifications History</h3>
                            <p className="text-slate-400 font-medium max-w-sm">No notification records were found on the server.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {notifications.map((notification, index) => (
                                <motion.div
                                    key={notification._id || (notification as any).id || index}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="p-6 bg-[#111] border border-white/5 hover:border-white/10 rounded-[24px] flex flex-col md:flex-row gap-6 md:items-center justify-between transition-colors shadow-lg"
                                >
                                    <div className="flex items-start gap-4">
                                        <div className={`mt-1 w-3 h-3 rounded-full flex-shrink-0 relative ${notification.isRead ? 'bg-slate-700' : 'bg-indigo-500'}`}>
                                            {!notification.isRead && (
                                                <div className="absolute inset-0 bg-indigo-500 rounded-full animate-ping opacity-50" />
                                            )}
                                        </div>
                                        <div className="space-y-1 text-left">
                                            <h3 className="text-lg font-bold text-white tracking-tight">{notification.title || 'Platform Update'}</h3>
                                            <p className="text-sm text-slate-400 leading-relaxed font-medium">
                                                {notification.message}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-start md:items-end gap-2 md:min-w-[150px] pl-7 md:pl-0 shrink-0 border-t border-white/5 pt-4 md:border-t-0 md:pt-0">
                                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest bg-white/[0.02] px-3 py-1.5 rounded-lg border border-white/5">
                                            {notification.createdAt ? new Date(notification.createdAt).toLocaleString() : 'Unknown Time'}
                                        </span>
                                        <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500">
                                            {notification.isRead ? <CheckCircle2 size={12} className="text-emerald-500" /> : <Bell size={12} className="text-indigo-400" />}
                                            <span className={notification.isRead ? "text-emerald-500/80" : "text-indigo-400"}>
                                                {notification.isRead ? 'Read' : 'Unread'}
                                            </span>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Broadcast Modal */}
                <AnimatePresence>
                    {isBroadcastModalOpen && (
                        <>
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
                                onClick={() => setIsBroadcastModalOpen(false)}
                            />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg z-50 p-4"
                            >
                                <div className="bg-[#111] border border-white/10 rounded-3xl shadow-2xl overflow-hidden relative">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -z-10" />

                                    <div className="p-6 border-b border-white/5 flex justify-between items-center bg-[#0a0a0a]">
                                        <h3 className="text-xl font-black text-white flex items-center gap-2">
                                            <Megaphone className="text-indigo-400" size={24} />
                                            Global Broadcast
                                        </h3>
                                        <button
                                            onClick={() => setIsBroadcastModalOpen(false)}
                                            className="text-slate-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 p-2 rounded-full"
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>

                                    <div className="p-6 space-y-6">
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Title</label>
                                                <input
                                                    type="text"
                                                    value={title}
                                                    onChange={(e) => setTitle(e.target.value)}
                                                    placeholder="E.g., Platform Maintenance"
                                                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Message</label>
                                                <textarea
                                                    value={body}
                                                    onChange={(e) => setBody(e.target.value)}
                                                    placeholder="Type your broadcast message here..."
                                                    rows={4}
                                                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all resize-none"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex gap-4 pt-4 border-t border-white/5">
                                            <Button
                                                variant="outline"
                                                className="flex-1 border-white/10 hover:bg-white/5 text-white"
                                                onClick={() => setIsBroadcastModalOpen(false)}
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                className="flex-1 bg-indigo-500 hover:bg-indigo-600 text-white shadow-[0_0_20px_rgba(99,102,241,0.2)] focus:ring-indigo-500/50 outline-none"
                                                disabled={!title || !body || broadcastMutation.isPending}
                                                onClick={() => broadcastMutation.mutate()}
                                            >
                                                {broadcastMutation.isPending ? (
                                                    <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                                                ) : (
                                                    <span className="flex items-center justify-center gap-2">
                                                        <Send size={18} /> Send Broadcast
                                                    </span>
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
