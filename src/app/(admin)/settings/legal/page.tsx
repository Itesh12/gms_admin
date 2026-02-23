'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { privacyPolicyService } from '@/services/privacyPolicyService';
import { termsAndConditionsService } from '@/services/termsAndConditionsService';
import { Button } from '@/components/ui/Button';
import { Loader2, ShieldCheck, FileText, Edit as EditIcon, Save, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

type PolicyType = 'privacy' | 'terms';

export default function LegalSettingsPage() {
    const queryClient = useQueryClient();
    const [activeTab, setActiveTab] = useState<PolicyType>('privacy');
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState('');

    // --- Data Fetching ---
    const { data: privacyPolicies = [], isLoading: loadingPrivacy } = useQuery({
        queryKey: ['privacyPolicies'],
        queryFn: privacyPolicyService.getAll,
    });

    const { data: termsAndConditions = [], isLoading: loadingTerms } = useQuery({
        queryKey: ['termsAndConditions'],
        queryFn: termsAndConditionsService.getAll,
    });

    const currentPrivacyPolicy = privacyPolicies.length > 0 ? privacyPolicies[0] : null;
    const currentTerms = termsAndConditions.length > 0 ? termsAndConditions[0] : null;

    // --- Mutations ---
    const privacyMutation = useMutation({
        mutationFn: async (text: string) => {
            if (currentPrivacyPolicy?.id) {
                return privacyPolicyService.update(currentPrivacyPolicy.id, { text });
            }
            return privacyPolicyService.create({ text });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['privacyPolicies'] });
            toast.success('Privacy Policy updated successfully');
            setIsEditing(false);
        },
        onError: (err: any) => {
            toast.error(err?.response?.data?.message || 'Failed to save Privacy Policy');
        }
    });

    const termsMutation = useMutation({
        mutationFn: async (text: string) => {
            if (currentTerms?.id) {
                return termsAndConditionsService.update(currentTerms.id, { text });
            }
            return termsAndConditionsService.create({ text });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['termsAndConditions'] });
            toast.success('Terms & Conditions updated successfully');
            setIsEditing(false);
        },
        onError: (err: any) => {
            toast.error(err?.response?.data?.message || 'Failed to save Terms & Conditions');
        }
    });

    const handleEdit = () => {
        setEditText(activeTab === 'privacy' ? (currentPrivacyPolicy?.text || '') : (currentTerms?.text || ''));
        setIsEditing(true);
    };

    const handleCancel = () => {
        setIsEditing(false);
        setEditText('');
    };

    const handleSave = () => {
        if (!editText.trim()) {
            toast.error("Content cannot be empty");
            return;
        }
        if (activeTab === 'privacy') {
            privacyMutation.mutate(editText);
        } else {
            termsMutation.mutate(editText);
        }
    };

    const isLoading = loadingPrivacy || loadingTerms;
    const isSaving = privacyMutation.isPending || termsMutation.isPending;

    return (
        <div className="min-h-screen bg-[#050505] -mt-10 -mx-4 md:-mx-8 pb-32 px-4 md:px-8 xl:px-12 pt-16">
            <div className="max-w-[1200px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12 mt-12">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-xl bg-orange-500/10 border border-orange-500/20">
                                <ShieldCheck size={20} className="text-orange-500" />
                            </div>
                            <span className="text-orange-400 font-black text-xs uppercase tracking-[0.3em]">Compliance</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter drop-shadow-sm uppercase leading-[0.9]">
                            Legal & Policies
                        </h1>
                        <p className="text-slate-400 font-bold tracking-tight text-lg mt-2">Manage your platform's Terms and Privacy agreements.</p>
                    </div>
                </div>

                {/* Tabs & Content Area */}
                <div className="bg-[#0A0A0A]/90 backdrop-blur-3xl border border-white/5 rounded-[40px] shadow-3xl overflow-hidden flex flex-col min-h-[600px]">
                    {/* Navigation Tabs */}
                    <div className="flex border-b border-white/5 p-4 gap-2 shrink-0">
                        <button
                            onClick={() => { setActiveTab('privacy'); setIsEditing(false); }}
                            className={cn(
                                "flex-1 md:flex-none flex items-center justify-center gap-3 h-14 px-8 rounded-2xl font-black uppercase tracking-widest text-xs transition-all duration-300",
                                activeTab === 'privacy'
                                    ? "bg-blue-500 text-black border border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.2)]"
                                    : "bg-[#111] text-slate-400 hover:bg-white/5 border border-white/5"
                            )}
                        >
                            <ShieldCheck size={16} className={activeTab === 'privacy' ? 'text-black' : 'text-blue-500'} />
                            Privacy Policy
                        </button>
                        <button
                            onClick={() => { setActiveTab('terms'); setIsEditing(false); }}
                            className={cn(
                                "flex-1 md:flex-none flex items-center justify-center gap-3 h-14 px-8 rounded-2xl font-black uppercase tracking-widest text-xs transition-all duration-300",
                                activeTab === 'terms'
                                    ? "bg-emerald-500 text-black border border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                                    : "bg-[#111] text-slate-400 hover:bg-white/5 border border-white/5"
                            )}
                        >
                            <FileText size={16} className={activeTab === 'terms' ? 'text-black' : 'text-emerald-500'} />
                            Terms & Conditions
                        </button>
                    </div>

                    {/* Content Section */}
                    <div className="p-8 md:p-12 flex-1 flex flex-col relative">
                        {isLoading ? (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Loader2 className="animate-spin text-slate-500" size={32} />
                            </div>
                        ) : (
                            <AnimatePresence mode="wait">
                                {isEditing ? (
                                    <motion.div
                                        key="editing"
                                        initial={{ opacity: 0, scale: 0.98 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.98 }}
                                        className="h-full flex flex-col gap-6"
                                    >
                                        <div className="flex justify-between items-center">
                                            <h3 className="text-xl font-black text-white tracking-tight">
                                                Editing {activeTab === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
                                            </h3>
                                        </div>
                                        <textarea
                                            value={editText}
                                            onChange={(e) => setEditText(e.target.value)}
                                            placeholder={`Enter your HTML or Markdown text for the ${activeTab === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'} here...`}
                                            className="w-full flex-1 min-h-[400px] p-6 rounded-3xl bg-[#050505] border border-white/10 text-slate-300 focus:border-blue-500/50 focus:bg-white/[0.02] outline-none transition-all resize-none shadow-inner font-mono text-sm leading-relaxed custom-scrollbar"
                                        />
                                        <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                                            <Button
                                                onClick={handleCancel}
                                                variant="ghost"
                                                className="h-12 px-6 rounded-xl hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 font-bold tracking-widest uppercase text-xs transition-all flex items-center gap-2"
                                            >
                                                <X size={16} /> Cancel
                                            </Button>
                                            <Button
                                                onClick={handleSave}
                                                disabled={isSaving}
                                                className="h-12 px-8 rounded-xl bg-blue-500 hover:bg-blue-400 text-black border border-blue-400 font-black tracking-widest uppercase text-xs shadow-[0_0_20px_rgba(59,130,246,0.2)] transition-all flex items-center gap-2"
                                            >
                                                {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                                                {isSaving ? 'Saving...' : 'Save Document'}
                                            </Button>
                                        </div>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="viewing"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="h-full flex flex-col"
                                    >
                                        <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-6">
                                            <div>
                                                <h3 className="text-2xl font-black text-white tracking-tighter">
                                                    Current {activeTab === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
                                                </h3>
                                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-2 flex items-center gap-2">
                                                    Status: <span className="text-emerald-400">Live</span>
                                                    {(activeTab === 'privacy' ? currentPrivacyPolicy?.updatedAt : currentTerms?.updatedAt) && (
                                                        <>
                                                            <span className="w-1 h-1 rounded-full bg-slate-700" />
                                                            Last updated: {new Date(activeTab === 'privacy' ? currentPrivacyPolicy!.updatedAt! : currentTerms!.updatedAt!).toLocaleDateString()}
                                                        </>
                                                    )}
                                                </p>
                                            </div>
                                            <Button
                                                onClick={handleEdit}
                                                className="h-12 px-6 rounded-xl bg-white/[0.03] border border-white/10 text-white hover:bg-white/10 hover:border-white/20 font-black uppercase tracking-widest text-xs transition-all hover:scale-[1.02]"
                                            >
                                                <EditIcon size={16} className="mr-2 text-blue-400" />
                                                Edit Document
                                            </Button>
                                        </div>

                                        <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 text-slate-300 leading-loose prose prose-invert prose-emerald max-w-none">
                                            {(activeTab === 'privacy' ? currentPrivacyPolicy?.text : currentTerms?.text) || (
                                                <div className="h-full flex flex-col items-center justify-center text-slate-500 py-20">
                                                    <FileText size={48} className="mb-4 opacity-50 text-slate-700" />
                                                    <p className="font-bold text-lg mb-2">No Content Available</p>
                                                    <p className="text-sm">You haven't added a {(activeTab === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions')} yet.</p>
                                                    <button onClick={handleEdit} className="mt-4 text-blue-500 hover:text-blue-400 font-black uppercase tracking-widest text-xs">
                                                        Start Editing
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
