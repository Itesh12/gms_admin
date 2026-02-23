'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { groundService, Ground } from '@/services/groundService';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ArrowLeft, Save, MapPin, Loader2, Image as ImageIcon, Phone, Mail, FileText, Info, Globe, Hash } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export default function GroundFormPage() {
    const router = useRouter();
    const params = useParams();
    const queryClient = useQueryClient();
    const isAddMode = params?.id === 'add';
    const groundId = params?.id as string;

    const [formData, setFormData] = useState<Partial<Ground>>({
        name: '',
        subtitle: '',
        description: '',
        address1: '',
        city: '',
        state: '',
        country: 'India',
        zipcode: '',
        email: '',
        mobile: '',
        status: 'Pending',
        coverImage: '',
    });

    const { data: existingGround, isLoading: isFetching } = useQuery({
        queryKey: ['ground', groundId],
        queryFn: async () => {
            const all = await groundService.getAllGrounds();
            return all.find(g => g.id === groundId);
        },
        enabled: !isAddMode && !!groundId,
    });

    useEffect(() => {
        if (existingGround && !isAddMode) {
            setFormData({
                ...existingGround,
                // Ensure optional fields are handled
                subtitle: existingGround.subtitle || '',
                description: existingGround.description || '',
                mobile: existingGround.mobile || '',
                email: existingGround.email || '',
                zipcode: existingGround.zipcode || '',
            });
        }
    }, [existingGround, isAddMode]);

    const saveMutation = useMutation({
        mutationFn: async (data: Partial<Ground>) => {
            // Strip out unknown fields to comply with backend Joi schema (allowUnknown: false)
            const payload = {
                name: data.name,
                subtitle: data.subtitle,
                description: data.description,
                address1: data.address1,
                city: data.city,
                state: data.state,
                zipcode: data.zipcode,
                country: data.country,
                mobile: data.mobile,
                email: data.email,
                status: data.status,
                coverImage: data.coverImage,
                owner: data.owner,
            };

            if (isAddMode) {
                // For create, backend also requires `location` field (can be same as address1 for now)
                return await groundService.createGround({ ...payload, location: data.location || data.address1 });
            } else {
                return await groundService.updateGround(groundId, payload);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['grounds'] });
            queryClient.invalidateQueries({ queryKey: ['ground', groundId] });
            router.push(`/grounds/${groundId}`);
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        saveMutation.mutate(formData);
    };

    if (isFetching) {
        return (
            <div className="flex flex-col justify-center items-center py-32 space-y-4">
                <Loader2 className="animate-spin text-emerald-500" size={48} />
                <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">Retrieving Venue Intelligence</p>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto pb-20 px-4">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div className="flex items-center gap-6">
                    <Link href={isAddMode ? "/grounds" : `/grounds/${groundId}`}>
                        <Button variant="ghost" className="w-16 h-16 rounded-3xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all active:scale-90 p-0 flex items-center justify-center">
                            <ArrowLeft size={24} />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-emerald-500 font-black uppercase tracking-[0.4em] text-[10px] mb-2">Venue Configuration</p>
                        <h1 className="text-5xl font-black text-white uppercase tracking-tighter leading-none">
                            {isAddMode ? 'Add New Ground' : 'Edit Venue Details'}
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="hidden md:flex flex-col items-end mr-4 text-right">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">System Status</p>
                        <p className="text-xs font-bold text-white uppercase italic">Active Node</p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column: Form Fields */}
                <div className="lg:col-span-8 space-y-8">
                    {/* Basic Information */}
                    <Card className="p-10 border-white/5 bg-[#0D0D0D]/80 backdrop-blur-xl rounded-[48px] relative overflow-hidden group">

                        <div className="flex items-center gap-4 mb-10 pb-6 border-b border-white/5">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                <FileText size={20} className="text-emerald-500" />
                            </div>
                            <h2 className="text-2xl font-black text-white uppercase tracking-tight">Identity & Branding</h2>
                        </div>

                        <div className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormGroup label="Venue Name" sublabel="Primary identifier">
                                    <input
                                        type="text"
                                        value={formData.name || ''}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="e.g. Green Valley Arena"
                                        required
                                        className="form-input-elite"
                                    />
                                </FormGroup>
                                <FormGroup label="Subtitle" sublabel="Short catchy description">
                                    <input
                                        type="text"
                                        value={formData.subtitle || ''}
                                        onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                                        placeholder="e.g. Premier Football & Cricket"
                                        className="form-input-elite"
                                    />
                                </FormGroup>
                            </div>

                            <FormGroup label="Description" sublabel="Detailed venue biography">
                                <textarea
                                    value={formData.description || ''}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Provide a detailed overview of your facility, its heritage, and its standout features..."
                                    className="form-input-elite min-h-[160px] py-6 resize-none"
                                />
                            </FormGroup>
                        </div>
                    </Card>

                    {/* Contact & Status */}
                    <Card className="p-10 border-white/5 bg-[#0D0D0D]/80 backdrop-blur-xl rounded-[48px]">
                        <div className="flex items-center gap-4 mb-10 pb-6 border-b border-white/5">
                            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                <Phone size={20} className="text-blue-500" />
                            </div>
                            <h2 className="text-2xl font-black text-white uppercase tracking-tight">Connectivity & Status</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-6">
                                <FormGroup label="Mobile Number" icon={Phone}>
                                    <input
                                        type="tel"
                                        value={formData.mobile || ''}
                                        onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                                        className="form-input-elite !pl-14"
                                        placeholder="+91 00000 00000"
                                    />
                                </FormGroup>
                                <FormGroup label="Email Address" icon={Mail}>
                                    <input
                                        type="email"
                                        value={formData.email || ''}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="form-input-elite !pl-14"
                                        placeholder="booking@venue.com"
                                    />
                                </FormGroup>
                            </div>

                            <div className="space-y-6">
                                <FormGroup label="Owner Intelligence" sublabel="Administrative lead">
                                    <input
                                        type="text"
                                        value={formData.owner || ''}
                                        disabled
                                        className="form-input-elite opacity-50 cursor-not-allowed"
                                        placeholder="Admin Node"
                                    />
                                </FormGroup>
                                <FormGroup label="Operational Status" sublabel="Live visibility control">
                                    <select
                                        className="form-input-elite appearance-none"
                                        value={formData.status || 'Pending'}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    >
                                        <option value="Pending" className="bg-[#0A0A0A]">Pending Audit</option>
                                        <option value="Approved" className="bg-[#0A0A0A]">Live / Approved</option>
                                        <option value="Rejected" className="bg-[#0A0A0A]">Rejected Node</option>
                                    </select>
                                </FormGroup>
                            </div>
                        </div>
                    </Card>

                    {/* Location Intelligence */}
                    <Card className="p-10 border-white/5 bg-[#0D0D0D]/80 backdrop-blur-xl rounded-[48px]">
                        <div className="flex items-center gap-4 mb-10 pb-6 border-b border-white/5">
                            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                                <MapPin size={20} className="text-amber-500" />
                            </div>
                            <h2 className="text-2xl font-black text-white uppercase tracking-tight">Geographic Intelligence</h2>
                        </div>

                        <div className="space-y-8">
                            <FormGroup label="Physical Address Line 1" icon={MapPin}>
                                <input
                                    type="text"
                                    value={formData.address1 || ''}
                                    onChange={(e) => setFormData({ ...formData, address1: e.target.value })}
                                    className="form-input-elite !pl-14"
                                    placeholder="St. Plot No, Street Name, Area"
                                    required
                                />
                            </FormGroup>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <FormGroup label="City">
                                    <input
                                        type="text"
                                        value={formData.city || ''}
                                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                        className="form-input-elite"
                                        required
                                    />
                                </FormGroup>
                                <FormGroup label="State">
                                    <input
                                        type="text"
                                        value={formData.state || ''}
                                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                        className="form-input-elite"
                                        required
                                    />
                                </FormGroup>
                                <FormGroup label="Zipcode" icon={Hash}>
                                    <input
                                        type="text"
                                        value={formData.zipcode || ''}
                                        onChange={(e) => setFormData({ ...formData, zipcode: e.target.value })}
                                        className="form-input-elite !pl-12"
                                        required
                                    />
                                </FormGroup>
                                <FormGroup label="Country" icon={Globe}>
                                    <input
                                        type="text"
                                        value={formData.country || 'India'}
                                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                                        className="form-input-elite !pl-12"
                                        required
                                    />
                                </FormGroup>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Right Column: Imagery & Submit */}
                <div className="lg:col-span-4 space-y-8">
                    <Card className="overflow-hidden bg-[#0D0D0D]/80 backdrop-blur-xl border-white/5 rounded-[48px] p-2">
                        <div className="p-8 pb-4">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Visual Asset</p>
                            <h3 className="text-xl font-black text-white uppercase tracking-tight italic">Primary Cover</h3>
                        </div>

                        <div className="relative aspect-[4/5] rounded-[40px] overflow-hidden bg-white/5 group m-2">
                            {formData.coverImage ? (
                                <>
                                    <img src={formData.coverImage} alt="Cover" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300 backdrop-blur-sm">
                                        <div className="text-center transform translate-y-4 group-hover:translate-y-0 transition-transform">
                                            <ImageIcon size={32} className="mx-auto text-white mb-2" />
                                            <p className="text-white font-black uppercase tracking-widest text-[10px]">Replace Asset</p>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                                    <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mb-6 border border-white/10 group-hover:scale-110 transition-transform duration-500">
                                        <ImageIcon size={32} className="text-emerald-500/50" />
                                    </div>
                                    <p className="text-white font-black uppercase tracking-widest text-xs">Deploy Primary Image</p>
                                    <p className="text-slate-500 text-[10px] mt-4 font-bold max-w-[160px]">Recommended: 1200x1600 High Definition Media</p>
                                </div>
                            )}
                            <input
                                type="url"
                                value={formData.coverImage || ''}
                                onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                title="Set Cover Image URL"
                            />
                        </div>

                        <div className="p-8 pt-4">
                            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-relaxed">
                                    This asset will be the primary visual representaton on the user-facing discovery portal.
                                </p>
                            </div>
                        </div>
                    </Card>

                    <div className="sticky top-8 space-y-4">
                        <Button
                            onClick={handleSubmit}
                            disabled={saveMutation.isPending}
                            className="w-full h-24 rounded-[32px] bg-emerald-600 text-white hover:bg-emerald-500 font-black uppercase tracking-[0.3em] shadow-glow active:scale-95 transition-all disabled:opacity-50"
                        >
                            {saveMutation.isPending ? <Loader2 className="animate-spin mr-3" /> : <Save className="mr-3" />}
                            Update Venue
                        </Button>
                        <p className="text-[10px] font-bold text-center text-slate-500 uppercase tracking-widest italic opacity-50">
                            Verified Node Access Required
                        </p>
                    </div>
                </div>
            </form>

            <style jsx global>{`
                .form-input-elite {
                    width: 100%;
                    height: 64px;
                    padding: 0 24px;
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 20px;
                    color: white;
                    font-size: 16px;
                    font-weight: 700;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    outline: none;
                }
                .form-input-elite:focus {
                    background: rgba(255, 255, 255, 0.05);
                    border-color: rgba(16, 185, 129, 0.5);
                    box-shadow: 0 0 30px rgba(16, 185, 129, 0.1);
                }
                .form-input-elite::placeholder {
                    color: rgba(255, 255, 255, 0.2);
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.1em;
                    font-size: 10px;
                }
                textarea.form-input-elite {
                    height: auto;
                }
                .shadow-glow {
                    box-shadow: 0 0 40px rgba(16, 185, 129, 0.2);
                }
            `}</style>
        </div>
    );
}

function FormGroup({ label, sublabel, children, icon: Icon }: any) {
    return (
        <div className="space-y-2 relative">
            <div className="flex justify-between items-baseline mb-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-4">{label}</label>
                {sublabel && <span className="text-[8px] font-bold text-slate-600 uppercase italic mr-2">{sublabel}</span>}
            </div>
            <div className="relative flex items-center">
                {Icon && (
                    <div className="absolute left-6 text-emerald-500/50 pointer-events-none">
                        <Icon size={18} />
                    </div>
                )}
                {children}
            </div>
        </div>
    );
}
