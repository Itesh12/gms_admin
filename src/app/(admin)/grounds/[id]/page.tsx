'use client';

import React from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { groundService } from '@/services/groundService';
import { categoriesService } from '@/services/categoriesService';
import { GroundPolicy } from '@/types/ground';


import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ArrowLeft, MapPin, Loader2, CalendarIcon, ShieldCheck, Edit, Plus, Info, Mail, Phone, Navigation, Star, FileText, CheckCircle2, User, Shield, X, Clock } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export default function GroundDetailsPage() {
    const router = useRouter();
    const params = useParams();
    const queryClient = useQueryClient();
    const groundId = params?.id as string;
    const [isContactModalOpen, setIsContactModalOpen] = React.useState(false);
    const [isAddAmenityModalOpen, setIsAddAmenityModalOpen] = React.useState(false);
    const [isAddPolicyModalOpen, setIsAddPolicyModalOpen] = React.useState(false);
    const [isEditPolicyModalOpen, setIsEditPolicyModalOpen] = React.useState(false);
    const [editingPolicy, setEditingPolicy] = React.useState<GroundPolicy | null>(null);
    const [newAmenity, setNewAmenity] = React.useState('');
    const [newPolicyTitle, setNewPolicyTitle] = React.useState('');
    const [newPolicyDesc, setNewPolicyDesc] = React.useState('');
    const [newPolicyType, setNewPolicyType] = React.useState('rules_and_regulations');
    const [newPolicyRules, setNewPolicyRules] = React.useState<string[]>([]);
    const [newCancellationRules, setNewCancellationRules] = React.useState<any[]>([]);
    const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
    const [localFacilities, setLocalFacilities] = React.useState<string[]>([]);
    const [localPolicies, setLocalPolicies] = React.useState<GroundPolicy[]>([]);
    const [isEditAmenityModalOpen, setIsEditAmenityModalOpen] = React.useState(false);
    const [editingAmenityIndex, setEditingAmenityIndex] = React.useState<number | null>(null);
    const [editAmenityValue, setEditAmenityValue] = React.useState('');

    // Pitch Creation State
    const [isAddPitchModalOpen, setIsAddPitchModalOpen] = React.useState(false);
    const [newPitchCategoryId, setNewPitchCategoryId] = React.useState('');
    const [newPitchName, setNewPitchName] = React.useState('');
    const [newPitchPrice, setNewPitchPrice] = React.useState('');
    const [newPitchSlotDuration, setNewPitchSlotDuration] = React.useState('60');
    const [newPitchBookingWindow, setNewPitchBookingWindow] = React.useState('7');
    const [newPitchRescheduleEnabled, setNewPitchRescheduleEnabled] = React.useState(false);
    const [newPitchRescheduleBefore, setNewPitchRescheduleBefore] = React.useState('24');
    const [newPitchStartTime, setNewPitchStartTime] = React.useState('06:00');
    const [newPitchEndTime, setNewPitchEndTime] = React.useState('23:00');
    const [newPitchStatus, setNewPitchStatus] = React.useState('Active');
    const [newPitchCoverImage, setNewPitchCoverImage] = React.useState('');



    React.useEffect(() => {
        const style = document.createElement('style');
        style.textContent = `
            .custom-scrollbar::-webkit-scrollbar { width: 4px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.02); border-radius: 10px; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(16, 185, 129, 0.2); border-radius: 10px; }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(16, 185, 129, 0.4); }
        `;
        document.head.appendChild(style);
        return () => { document.head.removeChild(style); };
    }, []);
    const { data: ground, isLoading: isLoadingGround } = useQuery({
        queryKey: ['ground', groundId],
        queryFn: async () => {
            const all = await groundService.getAllGrounds();
            return all.find(g => g.id === groundId);
        },
        enabled: !!groundId,
    });

    const { data: categories = [], isLoading: isLoadingCategories } = useQuery({
        queryKey: ['groundCategories', groundId],
        queryFn: () => groundService.getGroundCategories(groundId),
        enabled: !!groundId,
    });

    const { data: globalCategoriesRes } = useQuery({
        queryKey: ['globalCategories'],
        queryFn: () => categoriesService.getAll({ limit: 100 }),
    });

    const globalCategories = globalCategoriesRes?.data || globalCategoriesRes?.categories || globalCategoriesRes || [];

    const { data: facilities } = useQuery({
        queryKey: ['groundFacilities', groundId],
        queryFn: () => groundService.getGroundFacilities(groundId),
        enabled: !!groundId,
    });

    const { data: policies = [] } = useQuery({
        queryKey: ['groundPolicies', groundId],
        queryFn: () => groundService.getGroundPolicies(groundId),
        enabled: !!groundId,
    });

    React.useEffect(() => {
        if (facilities) {
            setLocalFacilities(prev => {
                if (JSON.stringify(prev) === JSON.stringify(facilities)) return prev;
                return facilities;
            });
        }
    }, [facilities]);

    React.useEffect(() => {
        if (policies) {
            setLocalPolicies(prev => {
                if (JSON.stringify(prev) === JSON.stringify(policies)) return prev;
                return policies;
            });
        }
    }, [policies]);

    const { data: reviews = [] } = useQuery({
        queryKey: ['groundReviews', groundId],
        queryFn: () => groundService.getGroundReviews(groundId),
        enabled: !!groundId,
    });

    const facilityMutation = useMutation({
        mutationFn: (newFacilities: string[]) => groundService.updateGroundFacilities(groundId, newFacilities),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['groundFacilities', groundId] });
            setIsAddAmenityModalOpen(false);
            setIsEditAmenityModalOpen(false);
            setNewAmenity('');
            setEditAmenityValue('');
            setEditingAmenityIndex(null);
        },
    });

    const addPitchMutation = useMutation({
        mutationFn: (payload: any) => groundService.addGroundCategory(groundId, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['groundCategories', groundId] });
            setIsAddPitchModalOpen(false);
            setNewPitchCategoryId('');
            setNewPitchName('');
            setNewPitchPrice('');
            setNewPitchSlotDuration('60');
            setNewPitchBookingWindow('7');
            setNewPitchRescheduleEnabled(false);
            setNewPitchRescheduleBefore('24');
            setNewPitchStartTime('06:00');
            setNewPitchEndTime('23:00');
            setNewPitchStatus('Active');
            setNewPitchCoverImage('');
        },
    });

    const policyMutation = useMutation({
        mutationFn: (newPolicy: Partial<GroundPolicy>) => {
            return groundService.addGroundPolicy({ ...newPolicy, groundId });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['policies', groundId] });
            setIsAddPolicyModalOpen(false);
            resetPolicyForm();
        },
    });

    const updatePolicyMutation = useMutation({
        mutationFn: (data: { id: string, policy: Partial<GroundPolicy> }) => {
            return groundService.updateGroundPolicy(data.id, data.policy);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['policies', groundId] });
            setIsEditPolicyModalOpen(false);
            setEditingPolicy(null);
            resetPolicyForm();
        },
    });

    const resetPolicyForm = () => {
        setNewPolicyTitle('');
        setNewPolicyDesc('');
        setNewPolicyType('rules_and_regulations');
        setNewPolicyRules([]);
        setNewCancellationRules([]);
    };

    const deletePolicyMutation = useMutation({
        mutationFn: (id: string) => groundService.deleteGroundPolicy(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['policies', groundId] });
        },
    });

    const handleEditAmenity = (index: number) => {
        setEditingAmenityIndex(index);
        setEditAmenityValue(localFacilities[index]);
        setIsEditAmenityModalOpen(true);
    };

    const handleDeleteAmenity = (index: number) => {
        const newFacs = [...localFacilities];
        newFacs.splice(index, 1);
        facilityMutation.mutate(newFacs);
    };

    if (isLoadingGround) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <Loader2 className="animate-spin text-emerald-500" size={48} />
                <p className="text-slate-500 font-black uppercase tracking-widest text-xs">Authenticating Venue Data...</p>
            </div>
        );
    }

    if (!ground) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
                <Info size={64} className="mb-6 text-slate-800" />
                <h2 className="text-4xl font-black text-white mb-4 uppercase tracking-tighter">Venue Not Found</h2>
                <Link href="/grounds">
                    <Button variant="outline" className="rounded-2xl border-white/10 text-white hover:bg-white/5 font-black uppercase tracking-widest text-xs h-14 px-10">Back to All Venues</Button>
                </Link>
            </div>
        );
    }

    const allImages = [
        ground.coverImage,
        ...(ground.images?.map(img => img.image) || [])
    ].filter(Boolean) as string[];

    const isPending = ground.status?.toLowerCase() === 'pending';
    const isApproved = ground.status?.toLowerCase() === 'approved';

    const handlePolicySubmit = () => {
        const policyData: Partial<GroundPolicy> = {
            title: newPolicyTitle,
            description: newPolicyDesc,
            type: newPolicyType,
            rulesList: newPolicyRules.filter(r => r.trim()),
            cancellationRules: newCancellationRules,
            effectiveFrom: editingPolicy?.effectiveFrom || new Date().toISOString()
        };

        if (editingPolicy) {
            updatePolicyMutation.mutate({ id: editingPolicy.id, policy: policyData });
        } else {
            policyMutation.mutate(policyData);
        }
    };

    const handleEditPolicy = (policy: GroundPolicy) => {
        setEditingPolicy(policy);
        setNewPolicyTitle(policy.title);
        setNewPolicyDesc(policy.description);
        setNewPolicyType(policy.type);
        setNewPolicyRules(policy.rulesList || []);
        setNewCancellationRules(policy.cancellationRules || []);
        setIsEditPolicyModalOpen(true);
    };

    return (
        <div className="min-h-screen bg-[#050505] -mt-10 -mx-4 md:-mx-8 pb-32 overflow-x-hidden">
            {/* Hero Section */}
            <div className="relative min-h-[600px] md:min-h-[700px] w-full overflow-hidden group flex flex-col">
                <AnimatePresence mode="wait">
                    <motion.img
                        key={currentImageIndex}
                        initial={{ opacity: 0, scale: 1.1 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 1.2, ease: "easeOut" }}
                        src={allImages[currentImageIndex] || ''}
                        alt={ground.name}
                        className="absolute inset-0 w-full h-full object-cover z-0"
                    />
                </AnimatePresence>

                {/* Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-black/20 to-transparent" />
                <div className="absolute inset-0 bg-black/30 md:bg-black/40 group-hover:bg-black/20 transition-colors duration-1000" />

                {/* Image Navigation */}
                {allImages.length > 1 && (
                    <div className="absolute inset-x-0 bottom-24 flex justify-center gap-2 z-20">
                        {allImages.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setCurrentImageIndex(i)}
                                className={cn(
                                    "h-1 transition-all rounded-full",
                                    currentImageIndex === i ? "w-12 bg-white" : "w-4 bg-white/30 hover:bg-white/50"
                                )}
                            />
                        ))}
                    </div>
                )}

                {/* Navbar/Back Button */}
                <div className="absolute top-8 left-4 md:left-8 z-30">
                    <Link href="/grounds">
                        <Button variant="ghost" className="rounded-full bg-black/40 backdrop-blur-2xl border border-white/10 text-white hover:bg-white/20 hover:border-white/30 px-5 h-12 flex items-center gap-3 transition-all">
                            <ArrowLeft size={20} />
                            <span className="font-black text-xs uppercase tracking-widest hidden sm:inline">Venues</span>
                        </Button>
                    </Link>
                </div>

                {/* Hero Content */}
                <div className="relative z-20 mt-auto pt-40 pb-20 md:pb-32 px-4 md:px-12 w-full">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 lg:gap-12"
                    >
                        <div className="space-y-8 flex-1">
                            <div className="flex flex-wrap items-center gap-4">
                                <span className={cn(
                                    "px-8 py-3 text-xs font-black rounded-full uppercase tracking-[0.3em] border backdrop-blur-3xl shadow-2xl transition-all",
                                    isApproved ? "bg-emerald-500/40 text-emerald-300 border-emerald-500/50 shadow-emerald-500/20 ring-4 ring-emerald-500/10" :
                                        isPending ? "bg-amber-500/50 text-amber-200 border-amber-500/60 shadow-amber-500/30 ring-4 ring-amber-500/20 animate-pulse" :
                                            "bg-rose-500/40 text-rose-300 border-rose-500/50 shadow-rose-500/20"
                                )}>
                                    {ground.status}
                                </span>
                                {ground.rating != null && (
                                    <div className="flex items-center gap-2.5 px-8 py-3 rounded-full bg-black/60 backdrop-blur-3xl border border-white/10 shadow-2xl">
                                        <Star size={16} className="text-amber-400 fill-amber-400" />
                                        <span className="text-white font-black text-[12px] tracking-[0.2em]">{ground.rating} EXCELLENCE</span>
                                    </div>
                                )}
                            </div>

                            <h1 className="text-4xl sm:text-5xl md:text-8xl font-black text-white tracking-tighter leading-[0.9] md:leading-[0.85] uppercase max-w-4xl break-words">
                                {ground.name}
                            </h1>

                            {ground.subtitle && (
                                <p className="text-emerald-400 text-xl sm:text-2xl md:text-3xl font-black italic tracking-tight opacity-95 max-w-2xl leading-snug">
                                    {ground.subtitle}
                                </p>
                            )}

                            <div className="flex flex-wrap items-center gap-6 text-slate-300 font-bold pt-4">
                                <div className="flex items-start md:items-center gap-3 md:gap-4">
                                    <div className="p-2 md:p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 shadow-lg shrink-0 mt-1 md:mt-0">
                                        <MapPin size={24} className="text-emerald-500 md:w-[26px] md:h-[26px]" />
                                    </div>
                                    <span className="text-sm md:text-2xl font-black tracking-wider md:tracking-widest uppercase text-white/90 leading-relaxed md:leading-normal">
                                        {ground.address1 ? `${ground.address1}, ` : ''}{ground.city}, {ground.state}
                                    </span>
                                </div>
                                {ground.distance != null && (
                                    <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 text-sm font-black tracking-widest uppercase">
                                        {ground.distance.toFixed(1)} KM
                                    </div>
                                )}
                            </div>
                        </div>

                        <Link href={`/grounds/${ground.id}/edit`} className="w-full md:w-auto mt-4 lg:mt-0">
                            <Button size="lg" className="w-full md:w-auto rounded-[32px] bg-white text-black hover:bg-emerald-500 hover:text-white font-black uppercase tracking-[0.2em] text-xs transition-all h-16 md:h-20 px-8 md:px-12 shadow-[0_30px_60px_rgba(255,255,255,0.1)] group">
                                <Edit size={24} className="mr-3 group-hover:rotate-12 transition-transform" />
                                <span>Manage Venue</span>
                            </Button>
                        </Link>
                    </motion.div>
                </div>
            </div>

            {/* Content Bento Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-8 md:px-12 -mt-10 md:-mt-16 relative z-30">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-10">

                    {/* Left Column: Stats & Details (8/12) */}
                    <div className="lg:col-span-8 space-y-6 md:space-y-10">

                        {/* Highlights Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                            {[
                                { label: 'Reviews', value: ground.totalRatings || 0, icon: Star },
                                { label: 'Category', value: categories[0]?.turfType || 'Premium', icon: ShieldCheck },
                                { label: 'Year Added', value: ground.createdAt ? new Date(ground.createdAt).getFullYear() : '2024', icon: CalendarIcon }
                            ].map((stat, i) => (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 * i + 0.5 }}
                                    key={i}
                                    className="p-8 rounded-[32px] bg-[#0A0A0A]/80 backdrop-blur-xl border border-white/5 shadow-3xl hover:border-emerald-500/40 hover:bg-[#111111] transition-all group"
                                >
                                    <stat.icon size={24} className="text-emerald-500/50 mb-6 group-hover:text-emerald-500 transition-colors" />
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.25em] mb-2">{stat.label}</p>
                                    <p className="text-white font-black text-sm md:text-lg tracking-tight line-clamp-2 leading-tight">{stat.value}</p>
                                </motion.div>
                            ))}
                        </div>

                        {/* About Section */}
                        <Card className="p-10 md:p-14 bg-[#0A0A0A] border-white/5 rounded-[48px] shadow-3xl overflow-hidden relative group">
                            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-emerald-500/5 blur-[120px] -mr-48 -mt-48 transition-colors group-hover:bg-emerald-500/10" />
                            <h3 className="text-3xl font-black text-white mb-8 uppercase tracking-tighter flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                                    <Info size={28} className="text-emerald-500" />
                                </div>
                                About the Experience
                            </h3>
                            <p className="text-slate-400 text-xl leading-relaxed font-bold italic tracking-tight opacity-90">
                                {ground.description || 'Elevate your game at this premier sporting destination. Designed for elite athletes and enthusiasts alike, this venue offers top-tier facilities for the ultimate sporting experience.'}
                            </p>
                        </Card>

                        {/* Amenities Bento Card */}
                        <Card className="p-10 md:p-14 bg-[#0A0A0A] border-white/5 rounded-[48px] shadow-3xl relative overflow-hidden">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-12">
                                <h3 className="text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                                        <Plus size={28} className="text-emerald-500" />
                                    </div>
                                    Premium Amenities
                                </h3>
                                <Button
                                    onClick={() => setIsAddAmenityModalOpen(true)}
                                    className="rounded-2xl bg-white/5 border border-white/10 hover:bg-emerald-500 hover:text-white text-emerald-400 font-black uppercase tracking-widest text-[10px] h-12 px-8 transition-all"
                                >
                                    <Plus size={16} className="mr-2" /> Add Amenity
                                </Button>
                            </div>
                            {localFacilities.length > 0 ? (
                                <div className="flex flex-wrap gap-4 items-center">
                                    {localFacilities.map((fac, idx) => (
                                        <motion.div
                                            whileHover={{ scale: 1.05 }}
                                            key={`local-fac-${idx}-${fac}`}
                                            className="relative flex items-center gap-3 p-4 pr-20 lg:pr-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] hover:border-emerald-500/30 transition-all group overflow-hidden h-14 w-fit min-w-[140px]"
                                        >
                                            <div className="w-8 h-8 shrink-0 rounded-xl bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20 transition-all">
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.7)]" />
                                            </div>
                                            <span className="text-white font-black tracking-tight text-sm uppercase whitespace-nowrap">
                                                {typeof fac === 'string' ? fac : (typeof fac === 'object' && fac ? (fac as any).name || (fac as any).title : String(fac))}
                                            </span>

                                            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-all translate-x-0 lg:translate-x-4 group-hover:translate-x-0">
                                                <button
                                                    onClick={() => handleEditAmenity(idx)}
                                                    className="p-1.5 rounded-lg bg-black/60 backdrop-blur-xl border border-white/10 hover:bg-emerald-500 hover:text-white text-slate-400 transition-all"
                                                >
                                                    <Edit size={12} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteAmenity(idx)}
                                                    className="p-1.5 rounded-lg bg-black/60 backdrop-blur-xl border border-white/10 hover:bg-red-500 hover:text-white text-slate-400 transition-all"
                                                >
                                                    <Plus size={12} className="rotate-45" />
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-24 text-center border-2 border-dashed border-white/5 rounded-[40px] bg-white/[0.01]">
                                    <Plus size={48} className="mx-auto text-slate-800 mb-6 drop-shadow-2xl" />
                                    <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-xs">No Amenities Cataloged</p>
                                    <p className="text-slate-700 font-bold mt-2">Start populating your venue's features</p>
                                </div>
                            )}
                        </Card>

                        {/* Two-Column Policies and Reviews */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
                            {/* Policies Card */}
                            <Card className="p-10 md:p-14 bg-[#0A0A0A] border-white/5 rounded-[48px] shadow-3xl">
                                <div className="flex justify-between items-center mb-10">
                                    <h3 className="text-3xl font-black text-white uppercase tracking-tighter">Policies</h3>
                                    <Button
                                        onClick={() => setIsAddPolicyModalOpen(true)}
                                        variant="ghost"
                                        className="w-10 h-10 p-0 rounded-xl bg-white/5 border border-white/10 hover:bg-emerald-500 text-emerald-400 hover:text-white transition-all"
                                    >
                                        <Plus size={20} />
                                    </Button>
                                </div>
                                <div className="space-y-10">
                                    {localPolicies.length > 0 ? (
                                        localPolicies.map((policy, idx) => (
                                            <div key={policy.id || `policy-${idx}`} className="space-y-4 relative group p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] hover:border-emerald-500/30 transition-all">
                                                <div className="absolute right-4 top-4 flex items-center gap-2 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-all">
                                                    <button
                                                        onClick={() => handleEditPolicy(policy)}
                                                        className="p-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-white border border-emerald-500/20 transition-all"
                                                    >
                                                        <Edit size={14} />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            if (confirm('Are you sure you want to delete this policy?')) {
                                                                deletePolicyMutation.mutate(policy.id);
                                                            }
                                                        }}
                                                        className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 transition-all"
                                                    >
                                                        <Plus className="rotate-45" size={14} />
                                                    </button>
                                                </div>
                                                <div className="flex items-center gap-3 mb-4">
                                                    <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black uppercase text-emerald-500 tracking-widest">
                                                        {policy.type === 'rules_and_regulations' ? 'Rules & Regulations' :
                                                            policy.type === 'cancellation' ? 'Cancellation Policy' :
                                                                policy.type === 'refund' ? 'Refund Policy' : 'General Policy'}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="p-2 rounded-lg bg-emerald-500/10">
                                                        <FileText size={20} className="text-emerald-500" />
                                                    </div>
                                                    <h4 className="font-black text-white text-lg tracking-tight uppercase">{policy.title}</h4>
                                                </div>
                                                <p className="text-slate-400 text-sm font-bold leading-relaxed tracking-tight opacity-80">
                                                    {policy.description}
                                                </p>
                                                {policy.type === 'rules_and_regulations' && policy.rulesList && policy.rulesList.length > 0 && (
                                                    <ul className="list-none text-slate-300 text-sm font-bold leading-relaxed mt-4 space-y-3">
                                                        {policy.rulesList.map((rule, ruleIdx) => (
                                                            <li key={ruleIdx} className="flex items-start gap-3">
                                                                <CheckCircle2 size={16} className="text-emerald-500 mt-1 shrink-0" />
                                                                <span className="opacity-90">{rule}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                                {policy.type === 'cancellation' && policy.cancellationRules && policy.cancellationRules.length > 0 && (
                                                    <div className="mt-6 space-y-3 p-5 rounded-2xl bg-white/[0.02] border border-white/5">
                                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Refund Rules</p>
                                                        {policy.cancellationRules.map((rule, ruleIdx) => (
                                                            <div key={ruleIdx} className="flex items-center justify-between gap-4">
                                                                <p className="text-slate-300 text-sm font-bold flex items-center gap-2">
                                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                                    Within {rule.minHoursBefore} Hours
                                                                </p>
                                                                <div className="px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-black uppercase">
                                                                    {rule.refundPercentage}% Refund ({rule.refundType})
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    ) : (
                                        <div className="space-y-4">
                                            <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">Club Regulations</p>
                                            <p className="text-slate-700 font-bold italic text-lg leading-relaxed">Standard professional club rules applied by default. Add custom policies to override.</p>
                                        </div>
                                    )}
                                </div>
                            </Card>

                            {/* Testimonials Card */}
                            <Card className="p-10 md:p-14 bg-[#0A0A0A] border-white/5 rounded-[48px] shadow-3xl relative overflow-hidden">
                                <Star size={100} className="absolute -right-8 -top-8 text-white/[0.01] rotate-12" />
                                <h3 className="text-3xl font-black text-white mb-10 uppercase tracking-tighter">Player Talk</h3>
                                {reviews.length > 0 ? (
                                    <div className="space-y-8 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                                        {reviews.map((review, i) => (
                                            <div key={review.id || `review-${i}`} className="space-y-6 pb-8 border-b border-white/[0.03] last:border-0 last:pb-0 group">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-emerald-500/20 overflow-hidden group-hover:border-emerald-500 transition-all">
                                                            {review.userId.profilePicture ? (
                                                                <img src={review.userId.profilePicture} alt={review.userId.name} className="w-full h-full object-cover" />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center text-slate-500"><User size={24} /></div>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <p className="text-white font-black text-xs uppercase tracking-widest">{review.userId.name}</p>
                                                            <div className="flex items-center gap-0.5 mt-1">
                                                                {[...Array(5)].map((_, i) => (
                                                                    <Star key={i} size={10} className={cn(i < review.rating ? "text-amber-400 fill-amber-400" : "text-white/10")} />
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <p className="text-white/90 text-lg font-bold tracking-tight leading-snug italic opacity-80 group-hover:opacity-100 transition-opacity">
                                                    "{review.message}"
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-10 opacity-30 text-center">
                                        <Star size={48} className="text-slate-500 mb-4" />
                                        <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">No Player Feedback</p>
                                    </div>
                                )}
                            </Card>
                        </div>
                    </div>

                    {/* Right Column: Sticky Pitch Finder (4/12) */}
                    <div className="lg:col-span-4 lg:sticky lg:top-8 self-start space-y-10">

                        <div className="flex items-end justify-between px-2 mb-8">
                            <div>
                                <h2 className="text-6xl font-black text-white/90 tracking-widest uppercase leading-none blur-[0.5px]">Pitches</h2>
                                <p className="text-emerald-500 font-black text-[12px] tracking-[0.3em] uppercase mt-2">{categories.length} UNITS</p>
                            </div>
                        </div>

                        <Button
                            onClick={() => setIsAddPitchModalOpen(true)}
                            className="w-full h-16 rounded-[24px] bg-white/[0.02] hover:bg-emerald-500/10 border border-white/10 hover:border-emerald-500/50 text-emerald-500 font-black uppercase tracking-[0.2em] text-xs transition-all flex items-center justify-center gap-3 mb-6 shadow-lg group relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/10 to-emerald-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out" />
                            <Plus size={18} className="group-hover:scale-110 transition-transform" />
                            Configure New Pitch
                        </Button>

                        <div className="flex flex-col gap-6">
                            {isLoadingCategories ? (
                                <div className="space-y-6">
                                    {[1, 2, 3].map(i => <div key={i} className="h-56 rounded-[48px] bg-white/5 animate-pulse" />)}
                                </div>
                            ) : categories.length === 0 ? (
                                <Card className="p-16 border-white/5 border-dashed border-2 bg-transparent text-center rounded-[48px]">
                                    <ShieldCheck size={48} className="mx-auto text-slate-800 mb-6" />
                                    <p className="text-slate-500 font-black uppercase tracking-widest text-xs italic">Awaiting Pitch Configuration</p>
                                </Card>
                            ) : (
                                categories.map((cat, i) => (
                                    <motion.div
                                        key={cat.id || `cat-${i}`}
                                        initial={{ opacity: 0, x: 50 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.15 + 0.8 }}
                                    >
                                        <Link href={`/grounds/${ground.id}/categories/${cat.id}`}>
                                            <Card className="group p-10 bg-[#0F0F0F] border border-white/5 hover:border-emerald-500/40 hover:bg-[#151515] transition-all cursor-pointer rounded-[48px] relative overflow-hidden shadow-2xl">
                                                <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 blur-[80px] opacity-0 group-hover:opacity-100 transition-opacity" />

                                                <div className="flex justify-between items-start mb-10 relative z-10">
                                                    <div className="space-y-3">
                                                        <h4 className="text-3xl font-black text-white tracking-tighter uppercase group-hover:text-emerald-400 transition-colors leading-none">
                                                            {cat.name}
                                                        </h4>
                                                        <div className="flex items-center gap-3">
                                                            <span className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-[9px] font-black text-slate-400 uppercase tracking-widest">{cat.turfType || 'PRO'}</span>
                                                            <span className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-[9px] font-black text-slate-400 uppercase tracking-widest">{cat.size || 'MAX'}</span>
                                                        </div>
                                                    </div>
                                                    <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-emerald-500 group-hover:border-emerald-400 transition-all shadow-xl">
                                                        <ArrowLeft size={22} className="text-white rotate-180 group-hover:scale-125 transition-transform" />
                                                    </div>
                                                </div>

                                                <div className="flex items-end justify-between relative z-10">
                                                    <div className="space-y-2">
                                                        <p className="text-[10px] uppercase tracking-widest text-slate-500 font-black">Elite Slot Access</p>
                                                        <p className="text-white font-black text-3xl flex items-baseline gap-2">
                                                            <span className="text-emerald-400">₹{cat.hourlyPricing}</span>
                                                            <span className="text-xs text-slate-500 font-bold italic lowercase tracking-normal">/ slot</span>
                                                        </p>
                                                    </div>
                                                    <div className={cn(
                                                        "px-5 py-2 text-[9px] font-black rounded-full uppercase tracking-widest border shadow-2xl",
                                                        cat.status === 'Active' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                                                    )}>
                                                        {cat.status}
                                                    </div>
                                                </div>
                                            </Card>
                                        </Link>
                                    </motion.div>
                                ))
                            )}

                            {/* Visual Accent Card / Contact Host Trigger */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 1.2 }}
                                onClick={() => setIsContactModalOpen(true)}
                                className="p-10 rounded-[48px] bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-800 text-white shadow-3xl flex flex-col justify-between min-h-[220px] overflow-hidden relative cursor-pointer group active:scale-95 transition-all"
                            >
                                <Star size={160} className="absolute -right-8 -bottom-8 opacity-10 rotate-12 group-hover:rotate-45 transition-transform duration-1000" />
                                <div className="space-y-2 relative z-10">
                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Venue Partnership</p>
                                    <h3 className="text-3xl font-black uppercase tracking-tighter leading-[0.9] w-2/3">
                                        Host your<br />events here
                                    </h3>
                                </div>
                                <Button className="w-full bg-black text-white hover:bg-white hover:text-black font-black uppercase tracking-[0.2em] text-[10px] rounded-2xl h-14 relative z-10 shadow-2xl transition-all">
                                    Contact Host Details
                                </Button>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Layer */}
            <AnimatePresence mode="wait">
                {/* Custom Contact Host Modal */}
                {isContactModalOpen && (
                    <div key="contact-modal" className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsContactModalOpen(false)}
                            className="absolute inset-0 bg-black/90 backdrop-blur-2xl"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative w-full max-w-lg bg-[#0A0A0A] border border-white/10 rounded-[48px] p-10 md:p-14 shadow-4xl overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-[80px] -mr-32 -mt-32" />
                            <div className="flex justify-between items-start mb-10">
                                <div>
                                    <p className="text-emerald-500 font-black uppercase tracking-[0.3em] text-[10px] mb-2">Authenticated Details</p>
                                    <h2 className="text-4xl font-black text-white uppercase tracking-tighter">Contact Venue</h2>
                                </div>
                                <Button
                                    onClick={() => setIsContactModalOpen(false)}
                                    variant="ghost"
                                    className="p-2 h-auto text-slate-500 hover:text-white"
                                >
                                    <Plus className="rotate-45" size={32} />
                                </Button>
                            </div>

                            <div className="space-y-8">
                                <div className="flex items-center gap-6 p-6 rounded-[32px] bg-white/[0.03] border border-white/5 group">
                                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500 transition-all">
                                        <Phone size={24} className="text-emerald-500 group-hover:text-black" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Direct Line</p>
                                        <p className="text-xl font-black text-white">{ground.mobile || 'Confidential'}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6 p-6 rounded-[32px] bg-white/[0.03] border border-white/5 group">
                                    <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500 transition-all">
                                        <Mail size={24} className="text-blue-500 group-hover:text-black" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Email Support</p>
                                        <p className="text-xl font-black text-white break-all">{ground.email}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-6 p-6 rounded-[40px] bg-white/[0.03] border border-white/5 group">
                                    <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center shrink-0 group-hover:bg-purple-500 transition-all">
                                        <Navigation size={24} className="text-purple-500 group-hover:text-black" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Global Positioning</p>
                                        <p className="text-lg font-bold text-white leading-tight mb-2">{ground.address1}, {ground.city}</p>
                                        <p className="text-xs font-black text-slate-500 tracking-widest">{ground.latitude}, {ground.longitude}</p>
                                    </div>
                                </div>
                            </div>

                            <Button
                                className="w-full mt-10 rounded-[32px] bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-[0.25em] h-20 shadow-glow active:scale-95 transition-all"
                                onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${ground.latitude},${ground.longitude}`, '_blank')}
                            >
                                <Navigation size={20} className="mr-3" />
                                Open in Navigator
                            </Button>
                        </motion.div>
                    </div>
                )}

                {/* Add Amenity Modal */}
                {isAddAmenityModalOpen && (
                    <div key="add-amenity-modal" className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsAddAmenityModalOpen(false)}
                            className="absolute inset-0 bg-black/90 backdrop-blur-2xl"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative w-full max-w-lg bg-[#0A0A0A] border border-white/10 rounded-[48px] p-10 md:p-14 shadow-4xl overflow-hidden"
                        >
                            <div className="flex justify-between items-start mb-10">
                                <div>
                                    <p className="text-emerald-500 font-black uppercase tracking-[0.3em] text-[10px] mb-2">Venue Configuration</p>
                                    <h2 className="text-4xl font-black text-white uppercase tracking-tighter text-wrap">Add Premium Amenity</h2>
                                </div>
                                <Button
                                    onClick={() => setIsAddAmenityModalOpen(false)}
                                    variant="ghost"
                                    className="p-2 h-auto text-slate-500 hover:text-white"
                                >
                                    <Plus className="rotate-45" size={32} />
                                </Button>
                            </div>

                            <div className="space-y-8">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Amenity Name</label>
                                    <input
                                        type="text"
                                        value={newAmenity}
                                        onChange={(e) => setNewAmenity(e.target.value)}
                                        placeholder="e.g. Floodlights, VIP Lounge"
                                        className="w-full h-20 px-8 rounded-[32px] bg-white/[0.03] border border-white/10 text-white font-bold focus:outline-none focus:border-emerald-500/50 focus:bg-white/[0.05] transition-all"
                                    />
                                </div>
                                <div className="p-8 rounded-[32px] bg-emerald-500/5 border border-emerald-500/10">
                                    <p className="text-slate-500 text-xs font-bold leading-relaxed">
                                        Adding an amenity here will propagate it to your local view immediately and persist it to the backend.
                                    </p>
                                </div>
                            </div>

                            <Button
                                className="w-full mt-10 rounded-[32px] bg-emerald-600 text-white hover:bg-emerald-500 font-black uppercase tracking-[0.25em] h-20 shadow-glow active:scale-95 transition-all disabled:opacity-50"
                                onClick={() => {
                                    facilityMutation.mutate([...localFacilities, newAmenity]);
                                }}
                                disabled={!newAmenity || facilityMutation.isPending}
                            >
                                {facilityMutation.isPending ? <Loader2 className="animate-spin" /> : 'Save Amenity'}
                            </Button>
                        </motion.div>
                    </div>
                )}

                {/* Edit Amenity Modal */}
                {isEditAmenityModalOpen && (
                    <div key="edit-amenity-modal" className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsEditAmenityModalOpen(false)}
                            className="absolute inset-0 bg-black/90 backdrop-blur-2xl"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative w-full max-w-lg bg-[#0A0A0A] border border-white/10 rounded-[48px] p-10 md:p-14 shadow-4xl overflow-hidden"
                        >
                            <div className="flex justify-between items-start mb-10">
                                <div>
                                    <p className="text-emerald-500 font-black uppercase tracking-[0.3em] text-[10px] mb-2">Venue Configuration</p>
                                    <h2 className="text-4xl font-black text-white uppercase tracking-tighter text-wrap">Edit Amenity</h2>
                                </div>
                                <Button
                                    onClick={() => setIsEditAmenityModalOpen(false)}
                                    variant="ghost"
                                    className="p-2 h-auto text-slate-500 hover:text-white"
                                >
                                    <Plus className="rotate-45" size={32} />
                                </Button>
                            </div>

                            <div className="space-y-8">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Amenity Name</label>
                                    <input
                                        type="text"
                                        value={editAmenityValue}
                                        onChange={(e) => setEditAmenityValue(e.target.value)}
                                        placeholder="e.g. Floodlights, VIP Lounge"
                                        className="w-full h-20 px-8 rounded-[32px] bg-white/[0.03] border border-white/10 text-white font-bold focus:outline-none focus:border-emerald-500/50 focus:bg-white/[0.05] transition-all"
                                    />
                                </div>
                            </div>

                            <Button
                                className="w-full mt-10 rounded-[32px] bg-emerald-600 text-white hover:bg-emerald-500 font-black uppercase tracking-[0.25em] h-20 shadow-glow active:scale-95 transition-all disabled:opacity-50"
                                onClick={() => {
                                    if (editingAmenityIndex !== null) {
                                        const newFacs = [...localFacilities];
                                        newFacs[editingAmenityIndex] = editAmenityValue;
                                        facilityMutation.mutate(newFacs);
                                    }
                                }}
                                disabled={!editAmenityValue || facilityMutation.isPending}
                            >
                                {facilityMutation.isPending ? <Loader2 className="animate-spin" /> : 'Update Amenity'}
                            </Button>
                        </motion.div>
                    </div>
                )}

                {/* Policy Modal (Add/Edit) */}
                {(isAddPolicyModalOpen || isEditPolicyModalOpen) && (
                    <div key="policy-modal" className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => {
                                setIsAddPolicyModalOpen(false);
                                setIsEditPolicyModalOpen(false);
                                setEditingPolicy(null);
                                resetPolicyForm();
                            }}
                            className="absolute inset-0 bg-black/90 backdrop-blur-2xl"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative w-full max-w-lg bg-[#0A0A0A] border border-white/10 rounded-[48px] p-10 md:p-14 shadow-4xl overflow-hidden"
                        >
                            <div className="flex justify-between items-start mb-10">
                                <div>
                                    <p className="text-emerald-500 font-black uppercase tracking-[0.3em] text-[10px] mb-2">Venue Governance</p>
                                    <h3 className="text-4xl font-black text-white uppercase tracking-tighter">
                                        {editingPolicy ? 'Edit Policy' : 'Add Policy'}
                                    </h3>
                                </div>
                                <Button
                                    onClick={() => {
                                        setIsAddPolicyModalOpen(false);
                                        setIsEditPolicyModalOpen(false);
                                        setEditingPolicy(null);
                                        resetPolicyForm();
                                    }}
                                    variant="ghost"
                                    className="p-2 h-auto text-slate-500 hover:text-white"
                                >
                                    <Plus className="rotate-45" size={32} />
                                </Button>
                            </div>

                            <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-4 custom-scrollbar">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Policy Type</label>
                                        <select
                                            value={newPolicyType}
                                            onChange={(e) => setNewPolicyType(e.target.value)}
                                            className="w-full h-14 px-6 rounded-2xl bg-white/[0.03] border border-white/10 text-white font-bold focus:outline-none focus:border-emerald-500/50 transition-all appearance-none"
                                        >
                                            <option value="rules_and_regulations" className="bg-[#0A0A0A]">Rules & Regulations</option>
                                            <option value="cancellation" className="bg-[#0A0A0A]">Cancellation</option>
                                            <option value="refund" className="bg-[#0A0A0A]">Refund</option>
                                            <option value="other" className="bg-[#0A0A0A]">Other</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Policy Title</label>
                                        <input
                                            type="text"
                                            value={newPolicyTitle}
                                            onChange={(e) => setNewPolicyTitle(e.target.value)}
                                            placeholder="e.g. Booking Window"
                                            className="w-full h-14 px-6 rounded-2xl bg-white/[0.03] border border-white/10 text-white font-bold focus:outline-none focus:border-emerald-500/50 transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Description</label>
                                    <textarea
                                        value={newPolicyDesc}
                                        onChange={(e) => setNewPolicyDesc(e.target.value)}
                                        placeholder="Detailed terms for this policy..."
                                        className="w-full h-24 p-6 rounded-2xl bg-white/[0.03] border border-white/10 text-white font-bold focus:outline-none focus:border-emerald-500/50 transition-all resize-none"
                                    />
                                </div>

                                {newPolicyType === 'rules_and_regulations' && (
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center ml-4">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Rules List</label>
                                            <Button
                                                variant="ghost"
                                                onClick={() => setNewPolicyRules([...newPolicyRules, ''])}
                                                className="text-[10px] text-emerald-500 hover:text-emerald-400 font-black flex items-center gap-1"
                                            >
                                                <Plus size={12} /> ADD RULE
                                            </Button>
                                        </div>
                                        <div className="space-y-3">
                                            {newPolicyRules.map((rule, idx) => (
                                                <div key={idx} className="flex gap-3">
                                                    <input
                                                        type="text"
                                                        value={rule}
                                                        onChange={(e) => {
                                                            const updated = [...newPolicyRules];
                                                            updated[idx] = e.target.value;
                                                            setNewPolicyRules(updated);
                                                        }}
                                                        placeholder={`Rule #${idx + 1}`}
                                                        className="flex-1 h-12 px-6 rounded-xl bg-white/[0.02] border border-white/5 text-white text-sm focus:outline-none focus:border-emerald-500/30 transition-all"
                                                    />
                                                    <button
                                                        onClick={() => setNewPolicyRules(newPolicyRules.filter((_, i) => i !== idx))}
                                                        className="p-3 rounded-xl bg-white/5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-all"
                                                    >
                                                        <Plus className="rotate-45" size={16} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {newPolicyType === 'cancellation' && (
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center ml-4">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Cancellation Rules</label>
                                            <Button
                                                variant="ghost"
                                                onClick={() => setNewCancellationRules([...newCancellationRules, { minHoursBefore: 24, refundType: 'full', refundPercentage: 100, charges: 0 }])}
                                                className="text-[10px] text-emerald-500 hover:text-emerald-400 font-black flex items-center gap-1"
                                            >
                                                <Plus size={12} /> ADD RULE
                                            </Button>
                                        </div>
                                        <div className="space-y-4">
                                            {newCancellationRules.map((cr, idx) => (
                                                <div key={idx} className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-white/[0.02] border border-white/5 relative group">
                                                    <button
                                                        onClick={() => setNewCancellationRules(newCancellationRules.filter((_, i) => i !== idx))}
                                                        className="absolute -right-2 -top-2 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                                                    >
                                                        <Plus size={12} className="rotate-45" />
                                                    </button>
                                                    <div className="space-y-1">
                                                        <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider ml-1">Hours Before</label>
                                                        <input
                                                            type="number"
                                                            value={(cr as any).minHoursBefore}
                                                            onChange={(e) => {
                                                                const updated = [...newCancellationRules];
                                                                updated[idx] = { ...cr, minHoursBefore: Number(e.target.value) };
                                                                setNewCancellationRules(updated);
                                                            }}
                                                            className="w-full h-10 px-4 rounded-lg bg-black border border-white/10 text-xs text-white"
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider ml-1">Refund Type</label>
                                                        <select
                                                            value={(cr as any).refundType}
                                                            onChange={(e) => {
                                                                const updated = [...newCancellationRules];
                                                                updated[idx] = { ...cr, refundType: e.target.value };
                                                                setNewCancellationRules(updated);
                                                            }}
                                                            className="w-full h-10 px-4 rounded-lg bg-black border border-white/10 text-xs appearance-none text-white"
                                                        >
                                                            <option value="full">Full</option>
                                                            <option value="partial">Partial</option>
                                                            <option value="none">None</option>
                                                        </select>
                                                    </div>
                                                    {(cr as any).refundType === 'partial' && (
                                                        <div className="col-span-2 space-y-1">
                                                            <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider ml-1">Refund Percentage (%)</label>
                                                            <input
                                                                type="number"
                                                                value={(cr as any).refundPercentage}
                                                                onChange={(e) => {
                                                                    const updated = [...newCancellationRules];
                                                                    updated[idx] = { ...cr, refundPercentage: Number(e.target.value) };
                                                                    setNewCancellationRules(updated);
                                                                }}
                                                                className="w-full h-10 px-4 rounded-lg bg-black border border-white/10 text-xs text-white"
                                                                placeholder="e.g. 50"
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <Button
                                className="w-full mt-10 rounded-[32px] bg-emerald-600 text-white hover:bg-emerald-500 font-black uppercase tracking-[0.25em] h-20 shadow-glow active:scale-95 transition-all disabled:opacity-50"
                                onClick={handlePolicySubmit}
                                disabled={!newPolicyTitle || !newPolicyDesc || policyMutation.isPending || updatePolicyMutation.isPending}
                            >
                                {policyMutation.isPending || updatePolicyMutation.isPending ? <Loader2 className="animate-spin" /> : editingPolicy ? 'Update Policy' : 'Commit Policy'}
                            </Button>
                        </motion.div>
                    </div>
                )}

                {/* Add Pitch Side Drawer */}
                {isAddPitchModalOpen && (
                    <div key="add-pitch-modal" className="fixed inset-0 z-[100] flex justify-end">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            onClick={() => setIsAddPitchModalOpen(false)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ x: '100%', opacity: 0.5 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: '100%', opacity: 0.5 }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="relative w-full max-w-2xl bg-[#080808] border-l border-white/5 h-full shadow-2xl flex flex-col overflow-hidden will-change-transform"
                        >
                            <div className="p-8 md:p-10 border-b border-white/5 bg-[#050505]/50 backdrop-blur-xl shrink-0 z-10 sticky top-0 flex justify-between items-center">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                                            <div className="w-3 h-3 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
                                        </div>
                                        <p className="text-emerald-500 font-black text-[11px] uppercase tracking-[0.3em]">Configure Unit</p>
                                    </div>
                                    <h2 className="text-4xl font-black text-white uppercase tracking-tighter">New Pitch</h2>
                                </div>
                                <Button
                                    onClick={() => setIsAddPitchModalOpen(false)}
                                    variant="ghost"
                                    className="h-12 w-12 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all shadow-inner border border-white/5"
                                >
                                    <X size={20} />
                                </Button>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-10 space-y-10">

                                {/* Section 1: Core Identifier */}
                                <div className="space-y-6 relative">
                                    <div className="absolute -left-10 top-2 bottom-0 w-[2px] bg-gradient-to-b from-emerald-500/50 to-transparent hidden md:block" />
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white font-black text-[10px] tracking-widest uppercase">01</div>
                                        <h3 className="text-xl font-bold text-white tracking-tight">Identity & Mapping</h3>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Global Category Link <span className="text-emerald-500">*</span></label>
                                            <div className="relative">
                                                <select
                                                    value={newPitchCategoryId}
                                                    onChange={(e) => setNewPitchCategoryId(e.target.value)}
                                                    className="w-full h-14 px-5 rounded-2xl bg-[#0f0f0f] border border-white/5 text-white font-semibold focus:outline-none focus:border-emerald-500/50 transition-all appearance-none"
                                                >
                                                    <option value="" disabled className="text-slate-500">Select standard type...</option>
                                                    {globalCategories.map((c: any) => (
                                                        <option key={c._id || c.id} value={c._id || c.id} className="bg-[#0f0f0f]">
                                                            {c.name}
                                                        </option>
                                                    ))}
                                                </select>
                                                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                                                    <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Custom Pitch Name</label>
                                            <input
                                                type="text"
                                                value={newPitchName}
                                                onChange={(e) => setNewPitchName(e.target.value)}
                                                placeholder="e.g. Turf A, Main Court"
                                                className="w-full h-14 px-5 rounded-2xl bg-[#0f0f0f] border border-white/5 text-white font-semibold focus:outline-none focus:border-emerald-500/50 transition-all placeholder:text-slate-600"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Display Status</label>
                                        <div className="flex gap-3">
                                            {['Active', 'Pending', 'Under Maintenance'].map((s) => (
                                                <button
                                                    key={s}
                                                    onClick={() => setNewPitchStatus(s)}
                                                    className={cn(
                                                        "flex-1 h-12 rounded-xl text-xs font-bold transition-all border",
                                                        newPitchStatus === s
                                                            ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.1)]"
                                                            : "bg-[#0f0f0f] border-white/5 text-slate-400 hover:border-white/20 hover:text-white"
                                                    )}
                                                >
                                                    {s}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Section 2: Economics */}
                                <div className="space-y-6 relative">
                                    <div className="absolute -left-10 top-2 bottom-0 w-[2px] bg-gradient-to-b from-emerald-500/30 to-transparent hidden md:block" />
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white font-black text-[10px] tracking-widest uppercase">02</div>
                                        <h3 className="text-xl font-bold text-white tracking-tight">Booking Rules & Economics</h3>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Base Hourly Price <span className="text-emerald-500">*</span></label>
                                            <div className="relative">
                                                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</div>
                                                <input
                                                    type="number"
                                                    value={newPitchPrice}
                                                    onChange={(e) => setNewPitchPrice(e.target.value)}
                                                    placeholder="0.00"
                                                    className="w-full h-14 pl-9 pr-5 rounded-2xl bg-[#0f0f0f] border border-white/5 text-white font-semibold focus:outline-none focus:border-emerald-500/50 transition-all placeholder:text-slate-600"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Slot Duration</label>
                                            <div className="relative">
                                                <select
                                                    value={newPitchSlotDuration}
                                                    onChange={(e) => setNewPitchSlotDuration(e.target.value)}
                                                    className="w-full h-14 px-5 rounded-2xl bg-[#0f0f0f] border border-white/5 text-white font-semibold focus:outline-none focus:border-emerald-500/50 transition-all appearance-none"
                                                >
                                                    <option value="30">30 Mins</option>
                                                    <option value="60">60 Mins</option>
                                                    <option value="90">90 Mins</option>
                                                    <option value="120">120 Mins</option>
                                                </select>
                                                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                                                    <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Adv. Booking</label>
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    value={newPitchBookingWindow}
                                                    onChange={(e) => setNewPitchBookingWindow(e.target.value)}
                                                    placeholder="Days"
                                                    className="w-full h-14 px-5 rounded-2xl bg-[#0f0f0f] border border-white/5 text-white font-semibold focus:outline-none focus:border-emerald-500/50 transition-all placeholder:text-slate-600"
                                                />
                                                <div className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 text-[10px] font-black uppercase tracking-widest pointer-events-none">Days</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-6 rounded-3xl bg-[#0f0f0f] border border-white/5 space-y-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h4 className="text-sm font-bold text-white tracking-tight">Allow Slot Rescheduling</h4>
                                                <p className="text-xs text-slate-500 mt-1">Users can modify their booked slots.</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer select-none">
                                                <input type="checkbox" className="sr-only peer" checked={newPitchRescheduleEnabled} onChange={(e) => setNewPitchRescheduleEnabled(e.target.checked)} />
                                                <div className="w-12 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500 border border-white/5"></div>
                                            </label>
                                        </div>

                                        <AnimatePresence>
                                            {newPitchRescheduleEnabled && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    className="space-y-2 pt-4 border-t border-white/5 overflow-hidden"
                                                >
                                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                                                        <Clock size={12} className="text-emerald-500" />
                                                        Minimum Deadline (Hours Before)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        value={newPitchRescheduleBefore}
                                                        onChange={(e) => setNewPitchRescheduleBefore(e.target.value)}
                                                        placeholder="e.g. 24"
                                                        className="w-full h-14 px-5 rounded-2xl bg-black/40 border border-white/5 text-white font-semibold focus:outline-none focus:border-emerald-500/50 transition-all placeholder:text-slate-600"
                                                    />
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>

                                {/* Section 3: Operations */}
                                <div className="space-y-6 relative">
                                    <div className="absolute -left-10 top-2 bottom-0 w-[2px] bg-gradient-to-b from-emerald-500/10 to-transparent hidden md:block" />
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white font-black text-[10px] tracking-widest uppercase">03</div>
                                        <h3 className="text-xl font-bold text-white tracking-tight">Standard Operating Hours</h3>
                                    </div>

                                    <p className="text-sm text-slate-400">Sets the initial daily availability window. You can customize specific days later.</p>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Open At (24H)</label>
                                            <div className="relative">
                                                <input
                                                    type="time"
                                                    value={newPitchStartTime}
                                                    onChange={(e) => setNewPitchStartTime(e.target.value)}
                                                    className="w-full h-14 px-5 rounded-2xl bg-[#0f0f0f] border border-white/5 text-white font-semibold focus:outline-none focus:border-emerald-500/50 transition-all appearance-none outline-none [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert-[0.6]"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Close At (24H)</label>
                                            <input
                                                type="time"
                                                value={newPitchEndTime}
                                                onChange={(e) => setNewPitchEndTime(e.target.value)}
                                                className="w-full h-14 px-5 rounded-2xl bg-[#0f0f0f] border border-white/5 text-white font-semibold focus:outline-none focus:border-emerald-500/50 transition-all appearance-none outline-none [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert-[0.6]"
                                            />
                                        </div>
                                    </div>
                                </div>

                            </div>

                            <div className="p-6 md:p-10 border-t border-white/5 bg-[#050505] shrink-0 mt-auto">
                                <Button
                                    className="w-full h-16 rounded-[24px] bg-emerald-500 text-black hover:bg-emerald-400 font-black uppercase tracking-[0.2em] text-sm shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_40px_rgba(16,185,129,0.5)] active:scale-[0.98] transition-all disabled:opacity-50 disabled:bg-white/5 disabled:text-white/30 disabled:border-white/10"
                                    onClick={() => {
                                        if (!newPitchCategoryId || !newPitchPrice) return;

                                        const baseWorkingDayTemplate = {
                                            startTime: newPitchStartTime || '00:00',
                                            endTime: newPitchEndTime || '23:59',
                                            isActive: true,
                                            prices: [{
                                                startTime: newPitchStartTime || '00:00',
                                                endTime: newPitchEndTime || '23:59',
                                                typeWisePrice: Number(newPitchPrice) || 0,
                                                isActive: true
                                            }]
                                        };

                                        const payload = {
                                            categoryId: newPitchCategoryId,
                                            name: newPitchName || undefined,
                                            slotDuration: Number(newPitchSlotDuration) || 60,
                                            dayToAllowUserCanBook: Number(newPitchBookingWindow) || 7,
                                            isRescheduleEnabled: newPitchRescheduleEnabled,
                                            rescheduleBefore: newPitchRescheduleEnabled ? (Number(newPitchRescheduleBefore) || 24) : undefined,
                                            status: newPitchStatus,
                                            coverImage: newPitchCoverImage || undefined,
                                            workingDay: [
                                                { day: 'Monday', ...baseWorkingDayTemplate },
                                                { day: 'Tuesday', ...baseWorkingDayTemplate },
                                                { day: 'Wednesday', ...baseWorkingDayTemplate },
                                                { day: 'Thursday', ...baseWorkingDayTemplate },
                                                { day: 'Friday', ...baseWorkingDayTemplate },
                                                { day: 'Saturday', ...baseWorkingDayTemplate },
                                                { day: 'Sunday', ...baseWorkingDayTemplate },
                                            ]
                                        };
                                        addPitchMutation.mutate(payload);
                                    }}
                                    disabled={!newPitchCategoryId || !newPitchPrice || addPitchMutation.isPending}
                                >
                                    {addPitchMutation.isPending ? (
                                        <div className="flex items-center gap-3">
                                            <Loader2 className="animate-spin" size={20} /> Deploying Unit
                                        </div>
                                    ) : 'Commit Pitch Configuration'}
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
