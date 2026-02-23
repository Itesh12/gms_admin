'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bannerService, Banner } from '@/services/bannerService';
import { Button } from '@/components/ui/Button';
import { Loader2, Image as ImageIcon, Plus, Edit, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function BannersPage() {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

    const [formData, setFormData] = useState<Partial<Banner>>({
        title: '',
        subTitle: '',
        type: 'HOME',
        image: '',
        isActive: true,
    });

    // --- Fetching ---
    const { data: responseData, isLoading } = useQuery({
        queryKey: ['banners'],
        queryFn: () => bannerService.getAll({ limit: 100 }), // Fetching latest banners
    });

    // Handle extraction (assuming response structure is either Data or array)
    const banners: Banner[] = responseData?.data || responseData?.banners || responseData || [];

    // --- Mutations ---
    const mutation = useMutation({
        mutationFn: async (data: Partial<Banner>) => {
            const bannerId = editingBanner?._id || (editingBanner as any)?.id;
            if (bannerId) {
                return bannerService.update(bannerId, data);
            }
            return bannerService.create(data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['banners'] });
            toast.success(editingBanner ? 'Banner updated' : 'Banner created');
            handleCloseModal();
        },
        onError: (err: any) => {
            toast.error(err?.response?.data?.message || 'Failed to save banner');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            return bannerService.delete(id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['banners'] });
            toast.success('Banner deleted');
        },
        onError: (err: any) => {
            toast.error(err?.response?.data?.message || 'Failed to delete banner');
        }
    });

    // --- Handlers ---
    const handleOpenModal = (banner?: Banner) => {
        if (banner) {
            setEditingBanner(banner);
            setFormData(banner);
        } else {
            setEditingBanner(null);
            setFormData({
                title: '',
                subTitle: '',
                type: 'HOME',
                image: '',
                isActive: true,
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingBanner(null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title || !formData.image) {
            toast.error('Title and Image URL are required');
            return;
        }
        mutation.mutate(formData);
    };

    const handleDelete = (id: string) => {
        if (confirm('Are you sure you want to delete this banner?')) {
            deleteMutation.mutate(id);
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] -mt-10 -mx-4 md:-mx-8 pb-32 px-4 md:px-8 xl:px-12 pt-16">
            <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 mt-12">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
                                <ImageIcon size={20} className="text-purple-500" />
                            </div>
                            <span className="text-purple-400 font-black text-xs uppercase tracking-[0.3em]">Marketing</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter drop-shadow-sm uppercase leading-[0.9]">
                            Banners
                        </h1>
                    </div>
                    <Button
                        onClick={() => handleOpenModal()}
                        className="bg-white text-black hover:bg-slate-200 h-14 px-8 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center gap-3 shadow-[0_0_40px_rgba(255,255,255,0.1)] hover:scale-105"
                    >
                        <Plus size={18} />
                        Create Banner
                    </Button>
                </div>

                {/* Banners Gallery Grid */}
                {isLoading ? (
                    <div className="flex items-center justify-center py-32">
                        <Loader2 className="w-8 h-8 animate-spin text-slate-500" />
                    </div>
                ) : banners.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-32 text-center bg-white/[0.02] border border-white/5 rounded-[40px]">
                        <ImageIcon className="w-16 h-16 text-slate-600 mb-6" />
                        <h3 className="text-2xl font-black text-white tracking-tight mb-2">No Banners Active</h3>
                        <p className="text-slate-400 font-medium mb-8">Get started by creating your first promotional banner.</p>
                        <Button onClick={() => handleOpenModal()} className="bg-purple-500 text-black hover:bg-purple-400 px-8 py-6 rounded-2xl font-black uppercase tracking-widest text-xs">
                            Create First Banner
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {banners.map((banner, index) => (
                            <motion.div
                                key={banner._id || (banner as any).id || index}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="group bg-[#0A0A0A] border border-white/5 rounded-3xl overflow-hidden shadow-2xl hover:border-white/20 transition-all duration-300 relative flex flex-col"
                            >
                                <div className="absolute top-4 right-4 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => handleOpenModal(banner)} className="p-2.5 bg-black/60 backdrop-blur border border-white/10 rounded-xl text-white hover:bg-blue-500/20 hover:text-blue-400 transition-colors shadow-2xl">
                                        <Edit size={16} />
                                    </button>
                                    <button onClick={() => handleDelete(banner._id || (banner as any).id)} className="p-2.5 bg-black/60 backdrop-blur border border-white/10 rounded-xl text-white hover:bg-rose-500/20 hover:text-rose-400 transition-colors shadow-2xl">
                                        <Trash2 size={16} />
                                    </button>
                                </div>

                                <div className="aspect-[16/9] w-full relative overflow-hidden bg-white/5">
                                    {banner.image ? (
                                        <img src={banner.image} alt={banner.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <ImageIcon size={40} className="text-white/10" />
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/20 to-transparent" />

                                    <div className="absolute bottom-4 left-4">
                                        <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full ${banner.type === 'HOME' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' :
                                            banner.type === 'DETAILS' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                                                'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                            }`}>
                                            {banner.type}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-6 flex-1 flex flex-col">
                                    <h3 className="text-lg font-bold text-white tracking-tight mb-1 truncate">{banner.title}</h3>
                                    <p className="text-sm text-slate-400 line-clamp-2">{banner.subTitle || 'No description provided'}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {/* Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
                            onClick={handleCloseModal}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-2xl bg-[#0F0F0F] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl z-10"
                        >
                            <div className="p-8 border-b border-white/5 flex justify-between items-center">
                                <div>
                                    <h2 className="text-3xl font-black text-white tracking-tighter">{editingBanner ? 'Edit Banner' : 'New Banner'}</h2>
                                    <p className="text-slate-400 font-medium text-sm mt-1">Configure promotional banner details</p>
                                </div>
                                <button onClick={handleCloseModal} className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-slate-400 transition-colors">
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8 space-y-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">Title *</label>
                                        <input
                                            type="text"
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            className="w-full h-14 bg-[#141414] border border-white/10 rounded-2xl px-6 text-white focus:border-purple-500/50 focus:bg-white/5 outline-none transition-all placeholder:text-slate-600"
                                            placeholder="Huge Independence Day Sale!"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">Subtitle</label>
                                        <input
                                            type="text"
                                            value={formData.subTitle}
                                            onChange={(e) => setFormData({ ...formData, subTitle: e.target.value })}
                                            className="w-full h-14 bg-[#141414] border border-white/10 rounded-2xl px-6 text-white focus:border-purple-500/50 focus:bg-white/5 outline-none transition-all placeholder:text-slate-600"
                                            placeholder="Use code PLAY20 to get 20% off your next booking."
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">Image URL *</label>
                                            <input
                                                type="text"
                                                value={formData.image}
                                                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                                                className="w-full h-14 bg-[#141414] border border-white/10 rounded-2xl px-6 text-white focus:border-purple-500/50 focus:bg-white/5 outline-none transition-all placeholder:text-slate-600"
                                                placeholder="https://..."
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">Display Type</label>
                                            <select
                                                value={formData.type}
                                                onChange={(e) => setFormData({ ...formData, type: e.target.value as 'HOME' | 'DETAILS' | 'OTHER' })}
                                                className="w-full h-14 bg-[#141414] border border-white/10 rounded-2xl px-6 text-white focus:border-purple-500/50 focus:bg-white/5 outline-none transition-all appearance-none"
                                            >
                                                <option value="HOME">Home Screen</option>
                                                <option value="DETAILS">Ground Details</option>
                                                <option value="OTHER">Other</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-end gap-3 pt-6 border-t border-white/5">
                                    <Button
                                        type="button"
                                        onClick={handleCloseModal}
                                        variant="ghost"
                                        className="h-14 px-8 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-white/5 hover:text-white text-slate-400 transition-colors"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        disabled={mutation.isPending}
                                        className="h-14 px-8 rounded-2xl bg-purple-500 hover:bg-purple-400 text-black font-black uppercase tracking-widest text-xs shadow-[0_0_20px_rgba(168,85,247,0.2)] transition-all flex items-center justify-center gap-2"
                                    >
                                        {mutation.isPending && <Loader2 size={16} className="animate-spin" />}
                                        {mutation.isPending ? 'Saving...' : 'Save Banner'}
                                    </Button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
