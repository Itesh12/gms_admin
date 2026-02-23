'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { feedbackService, FeedBack } from '@/services/feedbackService';
import { Button } from '@/components/ui/Button';
import { Loader2, MessageSquare, Star, MailOpen, Trash2, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function FeedbackPage() {
    const queryClient = useQueryClient();
    const [selectedFeedback, setSelectedFeedback] = useState<FeedBack | null>(null);

    // --- Fetching ---
    const { data: responseData, isLoading } = useQuery({
        queryKey: ['feedback'],
        queryFn: () => feedbackService.getAll({ limit: 100 }), // Fetching latest feedback
    });

    const feedbacks: FeedBack[] = responseData?.data || responseData?.feedbacks || responseData || [];

    // --- Mutations ---
    const toggleActiveMutation = useMutation({
        mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
            return feedbackService.update(id, { isActive: !isActive });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['feedback'] });
            toast.success('Feedback status updated (Marked as Resolved/Unresolved)');
        },
        onError: (err: any) => {
            toast.error(err?.response?.data?.message || 'Failed to update feedback');
        }
    });

    // --- Handlers ---
    const handleToggleStatus = (e: React.MouseEvent, feedback: FeedBack) => {
        e.stopPropagation();
        toggleActiveMutation.mutate({ id: feedback._id, isActive: feedback.isActive });
    };

    const renderStars = (rating?: number) => {
        if (!rating) return null;
        return (
            <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                    <Star
                        key={i}
                        size={14}
                        className={i < rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}
                    />
                ))}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#050505] -mt-10 -mx-4 md:-mx-8 pb-32 px-4 md:px-8 xl:px-12 pt-16 flex flex-col md:flex-row gap-8">
            {/* Left Column: Inbox List */}
            <div className="w-full md:w-[400px] lg:w-[450px] shrink-0 flex flex-col space-y-6 animate-in fade-in slide-in-from-left-8 duration-1000 ease-out">
                {/* Header */}
                <div className="space-y-2 mt-12 mb-4">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20">
                            <MessageSquare size={20} className="text-blue-500" />
                        </div>
                        <span className="text-blue-400 font-black text-xs uppercase tracking-[0.3em]">Inbox</span>
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tighter drop-shadow-sm uppercase leading-[0.9]">
                        Feedback
                    </h1>
                </div>

                {/* List Container */}
                <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-3 pb-8 h-[calc(100vh-250px)] pr-2">
                    {isLoading ? (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="w-8 h-8 animate-spin text-slate-500" />
                        </div>
                    ) : feedbacks.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center bg-white/[0.02] border border-white/5 rounded-[32px]">
                            <MailOpen className="w-12 h-12 text-slate-600 mb-4" />
                            <h3 className="text-lg font-black text-white tracking-tight mb-1">Inbox Empty</h3>
                            <p className="text-slate-400 text-sm">No feedback received yet.</p>
                        </div>
                    ) : (
                        feedbacks.map((item, index) => (
                            <motion.button
                                onClick={() => setSelectedFeedback(item)}
                                key={item._id || (item as any).id || index}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className={`text-left p-5 rounded-3xl border transition-all duration-300 relative group flex w-full flex-col gap-3 ${selectedFeedback?._id === item._id
                                    ? 'bg-blue-500/10 border-blue-500/30'
                                    : 'bg-[#0A0A0A] border-white/5 hover:border-white/10 hover:bg-white/[0.02]'
                                    }`}
                            >
                                <div className="flex justify-between items-start w-full">
                                    <h3 className="text-white font-bold tracking-tight truncate pr-4 text-base">
                                        {item.title || 'Support Request'}
                                    </h3>
                                    {renderStars(item.rating)}
                                </div>
                                <p className="text-slate-400 text-sm line-clamp-2 leading-relaxed">
                                    {item.message}
                                </p>
                                <div className="flex justify-between items-center w-full mt-2">
                                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recent'}
                                    </span>
                                    <div
                                        onClick={(e) => handleToggleStatus(e, item)}
                                        className={`px-2 py-1 rounded w-fit text-[9px] font-black uppercase tracking-widest flex items-center gap-1 transition-all ${!item.isActive
                                            ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                                            : 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30'
                                            }`}
                                    >
                                        {!item.isActive ? <CheckCircle2 size={10} /> : <ShieldAlert size={10} />}
                                        {!item.isActive ? 'Resolved' : 'Pending'}
                                    </div>
                                </div>
                            </motion.button>
                        ))
                    )}
                </div>
            </div>

            {/* Right Column: Reading Pane */}
            <div className="flex-1 mt-12 md:mt-[104px] animate-in fade-in slide-in-from-right-8 duration-1000 ease-out flex h-[calc(100vh-200px)]">
                {selectedFeedback ? (
                    <div className="w-full h-full bg-[#0A0A0A]/90 backdrop-blur-3xl border border-white/5 rounded-[40px] shadow-3xl p-8 md:p-12 flex flex-col relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500" />

                        <div className="flex justify-between items-start border-b border-white/5 pb-8 mb-8">
                            <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-500/30 text-blue-400 font-black">
                                        {selectedFeedback.title ? selectedFeedback.title.charAt(0).toUpperCase() : 'U'}
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black text-white tracking-tight">{selectedFeedback.title || 'User Feedback'}</h2>
                                        <p className="text-slate-400 text-sm font-medium mt-1">Submitted on {selectedFeedback.createdAt ? new Date(selectedFeedback.createdAt).toLocaleString() : 'Unknown Date'}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col items-end gap-3">
                                {renderStars(selectedFeedback.rating)}
                                <div className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest flex items-center gap-2 ${!selectedFeedback.isActive
                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                    }`}>
                                    {!selectedFeedback.isActive ? <CheckCircle2 size={14} /> : <ShieldAlert size={14} />}
                                    {!selectedFeedback.isActive ? 'Resolution Complete' : 'Awaiting Action'}
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 pb-8">
                            <div className="prose prose-invert max-w-none">
                                <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Message Content</h4>
                                <div className="bg-[#111] border border-white/5 rounded-3xl p-8 text-slate-300 text-base leading-loose whitespace-pre-wrap">
                                    {selectedFeedback.message}
                                </div>
                            </div>

                            <div className="mt-8 grid grid-cols-2 gap-4">
                                <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Linked Account ID</span>
                                    <span className="text-slate-300 font-mono text-sm">{selectedFeedback.userId || 'Anonymous / Not Provided'}</span>
                                </div>
                                <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Linked Ground ID</span>
                                    <span className="text-slate-300 font-mono text-sm">{selectedFeedback.groundId || 'General Feedback'}</span>
                                </div>
                            </div>
                        </div>

                        <div className="pt-8 border-t border-white/5 flex gap-4">
                            <Button
                                onClick={(e) => handleToggleStatus(e, selectedFeedback)}
                                className={`flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-3 ${selectedFeedback.isActive
                                    ? 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                                    : 'bg-white/10 hover:bg-white/20 text-white'
                                    }`}
                            >
                                {selectedFeedback.isActive ? <CheckCircle2 size={18} /> : <MessageSquare size={18} />}
                                {selectedFeedback.isActive ? 'Mark as Resolved' : 'Reopen Ticket'}
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="w-full h-full bg-white/[0.01] border border-white/5 rounded-[40px] flex flex-col items-center justify-center text-center p-12">
                        <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6">
                            <MailOpen size={32} className="text-slate-500 relative left-1" />
                        </div>
                        <h3 className="text-2xl font-black text-white tracking-tight mb-2">Select a Message</h3>
                        <p className="text-slate-500 max-w-sm">Click on any feedback card from the inbox on the left to read its full contents and manage its resolution status.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
