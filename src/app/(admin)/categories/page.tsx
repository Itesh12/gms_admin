"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { categoriesService, Category } from "@/services/categoriesService";
import { Button } from "@/components/ui/Button";
import {
    Loader2,
    Tags,
    Plus,
    Edit,
    Trash2,
    X,
    GripVertical,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function CategoriesPage() {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);

    const [formData, setFormData] = useState<Partial<Category>>({
        name: "",
        image: "",
        isActive: true,
        sequenceNumber: 0,
    });

    // --- Fetching ---
    const { data: responseData, isLoading } = useQuery({
        queryKey: ["categories"],
        queryFn: () => categoriesService.getAll({ limit: 100 }), // Fetching all categories
    });

    const categories: Category[] =
        responseData?.data || responseData?.categories || responseData || [];

    // --- Mutations ---
    const mutation = useMutation({
        mutationFn: async (data: Partial<Category>) => {
            const catId = editingCategory?._id || (editingCategory as any)?.id;
            if (catId) {
                return categoriesService.update(catId, data);
            }
            return categoriesService.create(data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["categories"] });
            toast.success(editingCategory ? "Category updated" : "Category created");
            handleCloseModal();
        },
        onError: (err: any) => {
            toast.error(err?.response?.data?.message || "Failed to save category");
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            return categoriesService.delete(id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["categories"] });
            toast.success("Category deleted");
        },
        onError: (err: any) => {
            toast.error(err?.response?.data?.message || "Failed to delete category");
        },
    });

    // --- Handlers ---
    const handleOpenModal = (category?: Category) => {
        if (category) {
            setEditingCategory(category);
            setFormData(category);
        } else {
            setEditingCategory(null);
            setFormData({
                name: "",
                image: "",
                isActive: true,
                sequenceNumber: categories.length + 1,
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingCategory(null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name) {
            toast.error("Category Name is required");
            return;
        }
        mutation.mutate(formData);
    };

    const handleDelete = (id: string) => {
        if (confirm("Are you sure you want to delete this category?")) {
            deleteMutation.mutate(id);
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] -mt-10 -mx-4 md:-mx-8 pb-32 px-4 md:px-8 xl:px-12 pt-16">
            <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 mt-12">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-xl bg-pink-500/10 border border-pink-500/20">
                                <Tags size={20} className="text-pink-500" />
                            </div>
                            <span className="text-pink-400 font-black text-xs uppercase tracking-[0.3em]">
                                Taxonomy
                            </span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter drop-shadow-sm uppercase leading-[0.9]">
                            Categories
                        </h1>
                    </div>
                    <Button
                        onClick={() => handleOpenModal()}
                        className="bg-white text-black hover:bg-slate-200 h-14 px-8 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center gap-3 shadow-[0_0_40px_rgba(255,255,255,0.1)] hover:scale-105"
                    >
                        <Plus size={18} />
                        Add Category
                    </Button>
                </div>

                {/* Categories List */}
                {isLoading ? (
                    <div className="flex items-center justify-center py-32">
                        <Loader2 className="w-8 h-8 animate-spin text-slate-500" />
                    </div>
                ) : categories.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-32 text-center bg-white/[0.02] border border-white/5 rounded-[40px]">
                        <Tags className="w-16 h-16 text-slate-600 mb-6" />
                        <h3 className="text-2xl font-black text-white tracking-tight mb-2">
                            No Categories
                        </h3>
                        <p className="text-slate-400 font-medium mb-8">
                            Start organizing your platform by adding sports categories.
                        </p>
                        <Button
                            onClick={() => handleOpenModal()}
                            className="bg-pink-500 text-black hover:bg-pink-400 px-8 py-6 rounded-2xl font-black uppercase tracking-widest text-xs"
                        >
                            Create First Category
                        </Button>
                    </div>
                ) : (
                    <div className="flex flex-col gap-4">
                        {categories
                            .sort((a, b) => (a.sequenceNumber || 0) - (b.sequenceNumber || 0))
                            .map((category, index) => (
                                <motion.div
                                    key={category._id || (category as any).id || index}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="group flex flex-col md:flex-row md:items-center justify-between p-4 pr-6 bg-[#0A0A0A]/80 backdrop-blur-xl border border-white/5 rounded-[24px] hover:border-white/10 transition-all duration-300 shadow-2xl hover:shadow-[0_8px_32px_rgba(0,0,0,0.4)] gap-4 md:gap-0"
                                >
                                    <div className="flex items-center gap-4 md:gap-6 w-full md:w-auto">
                                        <div className="cursor-grab hover:text-white text-slate-600 transition-colors p-2 shrink-0 hidden md:block">
                                            <GripVertical size={20} />
                                        </div>
                                        <div className="w-16 h-16 rounded-[16px] bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden flex-shrink-0">
                                            {category.image ? (
                                                <img
                                                    src={category.image}
                                                    alt={category.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <Tags size={24} className="text-slate-600" />
                                            )}
                                        </div>
                                        <div className="space-y-1 flex-1 min-w-0 pr-2">
                                            <h3 className="text-xl font-bold text-white tracking-tight flex flex-wrap items-center gap-2 md:gap-3">
                                                <span className="truncate max-w-[120px] sm:max-w-[200px] md:max-w-[400px] block">
                                                    {category.name}
                                                </span>
                                                {!category.isActive && (
                                                    <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] font-black uppercase tracking-widest shrink-0">
                                                        Inactive
                                                    </span>
                                                )}
                                            </h3>
                                            <p className="text-xs font-medium text-slate-500 uppercase tracking-widest">
                                                Sequence: {category.sequenceNumber || index + 1}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 transition-opacity self-end md:self-auto shrink-0 border-t border-white/5 md:border-t-0 pt-4 md:pt-0 w-full md:w-auto justify-end">
                                        <button
                                            onClick={() => handleOpenModal(category)}
                                            className="p-3 bg-white/5 hover:bg-blue-500/10 border border-transparent hover:border-blue-500/20 rounded-xl text-slate-400 hover:text-blue-400 transition-all"
                                        >
                                            <Edit size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(category._id || (category as any).id)}
                                            className="p-3 bg-white/5 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 rounded-xl text-slate-400 hover:text-rose-400 transition-all"
                                        >
                                            <Trash2 size={18} />
                                        </button>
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
                            className="relative w-full max-w-lg bg-[#0F0F0F] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl z-10"
                        >
                            <div className="p-8 border-b border-white/5 flex justify-between items-center bg-gradient-to-b from-white/[0.02] to-transparent">
                                <div>
                                    <h2 className="text-3xl font-black text-white tracking-tighter">
                                        {editingCategory ? "Edit Category" : "New Category"}
                                    </h2>
                                    <p className="text-slate-400 font-medium text-sm mt-1">
                                        Configure sports category details
                                    </p>
                                </div>
                                <button
                                    onClick={handleCloseModal}
                                    className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-slate-400 transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-8 space-y-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">
                                            Name *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) =>
                                                setFormData({ ...formData, name: e.target.value })
                                            }
                                            className="w-full h-14 bg-[#141414] border border-white/10 rounded-2xl px-6 text-white focus:border-pink-500/50 focus:bg-white/5 outline-none transition-all placeholder:text-slate-600"
                                            placeholder="e.g. Cricket, Football"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">
                                            Icon / Image URL
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.image}
                                            onChange={(e) =>
                                                setFormData({ ...formData, image: e.target.value })
                                            }
                                            className="w-full h-14 bg-[#141414] border border-white/10 rounded-2xl px-6 text-white focus:border-pink-500/50 focus:bg-white/5 outline-none transition-all placeholder:text-slate-600"
                                            placeholder="https://..."
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">
                                                Sequence
                                            </label>
                                            <input
                                                type="number"
                                                value={formData.sequenceNumber}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        sequenceNumber: parseInt(e.target.value),
                                                    })
                                                }
                                                className="w-full h-14 bg-[#141414] border border-white/10 rounded-2xl px-6 text-white focus:border-pink-500/50 focus:bg-white/5 outline-none transition-all"
                                                min="0"
                                            />
                                        </div>
                                        <div className="flex items-center h-full pt-6">
                                            <label className="flex items-center gap-3 cursor-pointer">
                                                <div className="relative">
                                                    <input
                                                        type="checkbox"
                                                        className="sr-only peer"
                                                        checked={formData.isActive}
                                                        onChange={(e) =>
                                                            setFormData({
                                                                ...formData,
                                                                isActive: e.target.checked,
                                                            })
                                                        }
                                                    />
                                                    <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-pink-500"></div>
                                                </div>
                                                <span className="text-sm font-bold text-slate-300 uppercase tracking-widest text-[10px]">
                                                    Active Status
                                                </span>
                                            </label>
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
                                        className="h-14 px-8 rounded-2xl bg-pink-500 hover:bg-pink-400 text-black font-black uppercase tracking-widest text-xs shadow-[0_0_20px_rgba(236,72,153,0.2)] transition-all flex items-center justify-center gap-2"
                                    >
                                        {mutation.isPending && (
                                            <Loader2 size={16} className="animate-spin" />
                                        )}
                                        {mutation.isPending ? "Saving..." : "Save Category"}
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
