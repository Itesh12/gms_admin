'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService, UserDetail } from '@/services/userService';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Search, Loader2, Mail, Calendar, Hash, MoreVertical, ShieldAlert, Users as UsersIcon, Download, Plus, X, Save, Edit as EditIcon, Eye, MapPin, User as UserIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function UsersPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<UserDetail | null>(null);
    const [viewingUser, setViewingUser] = useState<UserDetail | null>(null);
    const [formData, setFormData] = useState({
        name: '', email: '', phone: '', password: '', // Needed for create only, ideally not returned on edit
        address: '', city: '', state: '', country: '', zipCode: '', gender: '', dateOfBirth: '', isGroundOwner: false, isAdmin: false
    });

    const queryClient = useQueryClient();

    const { data: users = [], isLoading } = useQuery({
        queryKey: ['users'],
        queryFn: userService.getAllUsers,
    });

    const filteredUsers = users.filter((user) =>
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const saveMutation = useMutation({
        mutationFn: async (data: any) => {
            if (editingUser) {
                return userService.updateUser(editingUser.id, data);
            } else {
                return userService.createUser(data);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            toast.success(`User successfully ${editingUser ? 'updated' : 'created'}`);
            closeModal();
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || 'Failed to save user');
        }
    });

    const openCreateModal = () => {
        setEditingUser(null);
        setFormData({ name: '', email: '', phone: '', password: '', address: '', city: '', state: '', country: '', zipCode: '', gender: '', dateOfBirth: '', isGroundOwner: false, isAdmin: false });
        setIsModalOpen(true);
    };

    const openEditModal = (user: UserDetail) => {
        setEditingUser(user);
        setFormData({
            name: user.name || '', email: user.email || '', phone: user.phone || '', password: '', // Don't pre-fill password on edit
            address: user.address || '', city: user.city || '', state: user.state || '', country: user.country || '', zipCode: user.zipCode || '', gender: user.gender || '',
            dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '', isGroundOwner: user.isGroundOwner || false, isAdmin: user.isAdmin || false
        });
        setIsModalOpen(true);
    };

    const openViewModal = (user: UserDetail) => {
        setViewingUser(user);
        setIsViewModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingUser(null);
    };

    const closeViewModal = () => {
        setIsViewModalOpen(false);
        setViewingUser(null);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        saveMutation.mutate(formData);
    };

    return (
        <div className="min-h-screen bg-[#050505] -mt-10 -mx-4 md:-mx-8 pb-32 px-4 md:px-8 xl:px-12 pt-16">
            <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8 mt-12">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20">
                                <UsersIcon size={20} className="text-blue-500" />
                            </div>
                            <span className="text-blue-400 font-black text-xs uppercase tracking-[0.3em]">Player Roster</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter drop-shadow-sm uppercase leading-[0.9]">
                            Users
                        </h1>
                        <p className="text-slate-400 font-bold tracking-tight text-lg mt-2">Manage athletes and platform members.</p>
                    </div>

                    <div className="w-full md:w-auto flex flex-col sm:flex-row gap-4 items-center">
                        <div className="w-full sm:w-[350px] relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                            <input
                                type="text"
                                placeholder="Search athletes by name or email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full h-14 pl-12 pr-4 bg-[#0A0A0A] border border-white/10 focus:border-blue-500/50 focus:bg-white/[0.02] rounded-2xl text-white placeholder:text-slate-600 font-bold tracking-wide outline-none transition-all shadow-inner"
                            />
                        </div>
                        <Button className="w-full sm:w-auto shrink-0 h-14 px-8 rounded-2xl bg-white/[0.03] border border-white/10 text-white hover:bg-white/10 hover:border-white/20 font-black uppercase tracking-widest text-xs transition-all shadow-lg hover:shadow-2xl">
                            <Download size={18} className="mr-3 text-slate-400" />
                            Export Data
                        </Button>
                        <Button onClick={openCreateModal} className="w-full sm:w-auto shrink-0 h-14 px-8 rounded-2xl bg-blue-500 hover:bg-blue-400 border border-blue-400 text-black font-black uppercase tracking-widest text-xs transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)]">
                            <Plus size={18} className="mr-3" />
                            Add Athlete
                        </Button>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex justify-center items-center py-40">
                        <Loader2 className="animate-spin text-blue-500 drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]" size={40} />
                    </div>
                ) : (
                    <Card className="p-0 overflow-hidden border border-white/5 bg-[#0A0A0A]/90 backdrop-blur-3xl shadow-3xl rounded-[40px]">
                        <div className="overflow-x-auto custom-scrollbar">
                            <table className="w-full text-left border-collapse min-w-[1000px]">
                                <thead>
                                    <tr className="bg-white/[0.02] border-b border-white/5 text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] shadow-sm">
                                        <th className="py-6 px-8 w-[35%] rounded-tl-[40px]">Athlete Profile</th>
                                        <th className="py-6 px-8 w-[25%]">Contact Info</th>
                                        <th className="py-6 px-8 w-[15%]">Location</th>
                                        <th className="py-6 px-8 w-[10%]">Account Status</th>
                                        <th className="py-6 px-8 w-[15%] text-right rounded-tr-[40px]">Security / Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/[0.02]">
                                    {filteredUsers.map((user, idx) => (
                                        <motion.tr
                                            key={user.id || idx}
                                            initial={{ opacity: 0, scale: 0.99 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: idx * 0.02 }}
                                            onClick={() => openViewModal(user)}
                                            className="hover:bg-white/[0.03] transition-colors group cursor-pointer"
                                        >
                                            <td className="py-5 px-8">
                                                <div className="flex items-center gap-5">
                                                    <div className="w-14 h-14 rounded-[20px] bg-[#111] border border-white/5 flex items-center justify-center text-slate-400 font-black shrink-0 shadow-inner group-hover:border-blue-500/30 group-hover:text-blue-400 transition-colors text-xl">
                                                        {user.name?.charAt(0)?.toUpperCase() || 'U'}
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-white tracking-tight text-lg group-hover:text-blue-400 transition-colors">{user.name}</p>
                                                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] mt-1 opacity-70 group-hover:opacity-100 transition-opacity">
                                                            ID: {user.id?.substring(user.id.length - 8) || 'N/A'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-5 px-8">
                                                <div className="flex flex-col gap-2 text-sm">
                                                    <span className="flex items-center gap-3 text-slate-300 font-medium">
                                                        <div className="p-1.5 rounded-lg bg-white/5 border border-white/5"><Mail size={14} className="text-slate-400" /></div>
                                                        {user.email || 'No email provided'}
                                                    </span>
                                                    <span className="flex items-center gap-3 text-xs text-slate-500 font-bold tracking-wide">
                                                        <div className="p-1.5 rounded-lg bg-white/5 border border-white/5"><Calendar size={14} className="text-slate-600" /></div>
                                                        Joined {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-5 px-8">
                                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.02] border border-white/5 text-slate-300 text-xs font-bold uppercase tracking-widest">
                                                    {user.city || 'Unknown'}
                                                </div>
                                            </td>
                                            <td className="py-5 px-8">
                                                <span className={cn(
                                                    "inline-flex items-center justify-center px-4 py-2 text-[9px] font-black rounded-xl uppercase tracking-[0.2em] border shadow-sm",
                                                    user.isActive
                                                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[inset_0_1px_1px_rgba(16,185,129,0.1)]"
                                                        : "bg-amber-500/10 text-amber-500 border-amber-500/20 shadow-[inset_0_1px_1px_rgba(245,158,11,0.1)]",
                                                    user.isBlocked && "bg-rose-500/10 text-rose-500 border-rose-500/20"
                                                )}>
                                                    <span className={cn(
                                                        "w-1.5 h-1.5 rounded-full mr-2",
                                                        user.isBlocked ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]" : user.isActive ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" : "bg-amber-500"
                                                    )} />
                                                    {user.isBlocked ? 'Blocked' : user.isActive ? 'Active' : 'Unverified'}
                                                </span>
                                            </td>
                                            <td className="py-5 px-8 text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all">
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); openViewModal(user); }}
                                                        className="h-10 w-10 text-slate-400 hover:text-white bg-white/5 rounded-xl border border-white/10 hover:border-white/20 hover:bg-white/10 transition-all flex items-center justify-center flex-shrink-0"
                                                        title="View Profile"
                                                    >
                                                        <Eye size={14} />
                                                    </button>
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); openEditModal(user); }}
                                                        className="h-10 w-10 text-slate-400 hover:text-white bg-white/5 rounded-xl border border-white/10 hover:border-white/20 hover:bg-white/10 transition-all flex items-center justify-center flex-shrink-0"
                                                        title="Edit Athlete"
                                                    >
                                                        <EditIcon size={14} />
                                                    </button>
                                                    {user.isActive && !user.isBlocked ? (
                                                        <button className="h-10 px-4 text-rose-500 hover:text-rose-400 bg-rose-500/5 rounded-xl border border-rose-500/20 hover:border-rose-500/50 transition-all font-black flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.2em]" title="Suspend Athlete">
                                                            <ShieldAlert size={14} /> <span className="hidden xl:inline">Suspend</span>
                                                        </button>
                                                    ) : (
                                                        <button className="h-10 px-4 text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 rounded-xl border border-emerald-500/20 hover:border-emerald-500/50 hover:bg-emerald-500/20 transition-all font-black flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.2em] shadow-[0_0_15px_rgba(16,185,129,0.15)]" title="Activate Athlete">
                                                            <ShieldAlert size={14} /> <span className="hidden xl:inline">Reactivate</span>
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))}

                                    {filteredUsers.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="py-32 px-8 text-center relative overflow-hidden">
                                                <div className="absolute inset-0 bg-[#0A0A0A] pointer-events-none" />
                                                <div className="relative z-10 flex flex-col items-center justify-center text-slate-500">
                                                    <div className="w-20 h-20 rounded-3xl bg-[#111] border border-white/5 flex items-center justify-center mb-6 shadow-inner">
                                                        <Search size={32} className="text-slate-700" />
                                                    </div>
                                                    <p className="text-2xl font-black text-white tracking-tighter mb-2">No Athletes Found</p>
                                                    <p className="text-sm font-bold tracking-wide text-slate-500">We couldn't find anyone matching "{searchTerm}".</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}

                {/* Add/Edit Modal */}
                <AnimatePresence>
                    {isModalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={closeModal}
                                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                            />

                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                className="relative w-full max-w-4xl bg-[#0A0A0A] border border-white/10 rounded-[40px] shadow-2xl overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-[80px] -mr-20 -mt-20 pointer-events-none" />

                                <form onSubmit={handleSave} className="relative z-10 flex flex-col h-full max-h-[90vh]">
                                    <div className="p-8 border-b border-white/5 flex justify-between items-center shrink-0">
                                        <div>
                                            <h2 className="text-2xl font-black text-white tracking-tighter">
                                                {editingUser ? 'Edit Athlete Profile' : 'Add New Athlete'}
                                            </h2>
                                            <p className="text-slate-400 font-bold tracking-tight text-sm">
                                                {editingUser ? 'Update the complete details of the platform user.' : 'Enroll a new user with full details.'}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={closeModal}
                                            className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 transition-colors"
                                        >
                                            <X size={18} />
                                        </button>
                                    </div>

                                    <div className="p-8 overflow-y-auto custom-scrollbar">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                            {/* Left Column: Personal Info */}
                                            <div className="space-y-6">
                                                <h3 className="text-white font-black uppercase tracking-widest text-xs border-b border-white/10 pb-2">Personal Details</h3>

                                                <div className="space-y-2">
                                                    <label className="text-[10px] uppercase tracking-widest font-black text-blue-500 ml-1">Full Name</label>
                                                    <Input
                                                        required
                                                        value={formData.name}
                                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                        placeholder="e.g. Lewis Hamilton"
                                                        className="bg-[#111] border-white/5 h-14 rounded-2xl text-white font-bold"
                                                    />
                                                </div>

                                                <div className="space-y-2">
                                                    <label className="text-[10px] uppercase tracking-widest font-black text-blue-500 ml-1">Email Address</label>
                                                    <Input
                                                        required
                                                        type="email"
                                                        value={formData.email}
                                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                        placeholder="lewis@mercedes.com"
                                                        className="bg-[#111] border-white/5 h-14 rounded-2xl text-white font-bold"
                                                    />
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] uppercase tracking-widest font-black text-blue-500 ml-1">Phone Number</label>
                                                        <Input
                                                            type="tel"
                                                            value={formData.phone}
                                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                            placeholder="+44 7700 900000"
                                                            className="bg-[#111] border-white/5 h-14 rounded-2xl text-white font-bold"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] uppercase tracking-widest font-black text-blue-500 ml-1">Gender</label>
                                                        <select
                                                            value={formData.gender}
                                                            onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                                            className="w-full bg-[#111] border border-white/5 h-14 px-4 rounded-2xl text-white font-bold outline-none focus:border-blue-500/50 appearance-none"
                                                        >
                                                            <option value="">Select Gender</option>
                                                            <option value="Male">Male</option>
                                                            <option value="Female">Female</option>
                                                            <option value="Other">Other</option>
                                                        </select>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] uppercase tracking-widest font-black text-blue-500 ml-1">Date of Birth</label>
                                                        <Input
                                                            type="date"
                                                            value={formData.dateOfBirth}
                                                            onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                                                            className="bg-[#111] border-white/5 h-14 rounded-2xl text-white font-bold"
                                                        />
                                                    </div>
                                                </div>

                                                {(!editingUser || formData.password !== undefined) && (
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] uppercase tracking-widest font-black text-rose-500 ml-1">Security: Password</label>
                                                        <Input
                                                            type="password"
                                                            required={!editingUser}
                                                            value={formData.password}
                                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                            placeholder={editingUser ? "Leave blank to keep unchanged" : "••••••••"}
                                                            className="bg-[#111] border-white/5 h-14 rounded-2xl text-white font-bold focus:border-rose-500/50"
                                                        />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Right Column: Address & Roles */}
                                            <div className="space-y-6">
                                                <h3 className="text-white font-black uppercase tracking-widest text-xs border-b border-white/10 pb-2">Location & Account Access</h3>

                                                <div className="space-y-2">
                                                    <label className="text-[10px] uppercase tracking-widest font-black text-emerald-500 ml-1">Address / Street</label>
                                                    <Input
                                                        value={formData.address}
                                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                                        placeholder="123 Pitch Rd."
                                                        className="bg-[#111] border-white/5 h-14 rounded-2xl text-white font-bold"
                                                    />
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] uppercase tracking-widest font-black text-emerald-500 ml-1">City</label>
                                                        <Input
                                                            value={formData.city}
                                                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                                            placeholder="City"
                                                            className="bg-[#111] border-white/5 h-14 rounded-2xl text-white font-bold"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] uppercase tracking-widest font-black text-emerald-500 ml-1">State / Province</label>
                                                        <Input
                                                            value={formData.state}
                                                            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                                            placeholder="State"
                                                            className="bg-[#111] border-white/5 h-14 rounded-2xl text-white font-bold"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] uppercase tracking-widest font-black text-emerald-500 ml-1">Country</label>
                                                        <Input
                                                            value={formData.country}
                                                            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                                                            placeholder="Country"
                                                            className="bg-[#111] border-white/5 h-14 rounded-2xl text-white font-bold"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] uppercase tracking-widest font-black text-emerald-500 ml-1">Zip / Postal Code</label>
                                                        <Input
                                                            value={formData.zipCode}
                                                            onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                                                            placeholder="ZIP Code"
                                                            className="bg-[#111] border-white/5 h-14 rounded-2xl text-white font-bold"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="pt-4 border-t border-white/5 space-y-4">
                                                    <label className="flex items-center gap-3 cursor-pointer group">
                                                        <div className={cn(
                                                            "w-6 h-6 rounded border flex items-center justify-center transition-colors",
                                                            formData.isAdmin ? "bg-amber-500 border-amber-500 text-black" : "bg-[#111] border-white/10 group-hover:border-amber-500/50"
                                                        )}>
                                                            {formData.isAdmin && <Save size={14} />}
                                                        </div>
                                                        <input
                                                            type="checkbox"
                                                            className="hidden"
                                                            checked={formData.isAdmin}
                                                            onChange={(e) => setFormData({ ...formData, isAdmin: e.target.checked })}
                                                        />
                                                        <div>
                                                            <p className="font-bold text-white text-sm">Make Administrator</p>
                                                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Grants full dashboard access</p>
                                                        </div>
                                                    </label>

                                                    <label className="flex items-center gap-3 cursor-pointer group">
                                                        <div className={cn(
                                                            "w-6 h-6 rounded border flex items-center justify-center transition-colors",
                                                            formData.isGroundOwner ? "bg-emerald-500 border-emerald-500 text-black" : "bg-[#111] border-white/10 group-hover:border-emerald-500/50"
                                                        )}>
                                                            {formData.isGroundOwner && <Save size={14} />}
                                                        </div>
                                                        <input
                                                            type="checkbox"
                                                            className="hidden"
                                                            checked={formData.isGroundOwner}
                                                            onChange={(e) => setFormData({ ...formData, isGroundOwner: e.target.checked })}
                                                        />
                                                        <div>
                                                            <p className="font-bold text-white text-sm">Ground Owner Setup</p>
                                                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Allows pitch listings capabilities</p>
                                                        </div>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-8 border-t border-white/5 bg-[#050505] flex justify-end gap-3 shrink-0 mt-auto">
                                        <Button
                                            type="button"
                                            onClick={closeModal}
                                            variant="ghost"
                                            className="h-12 px-6 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white font-bold tracking-widest uppercase text-xs transition-all"
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={saveMutation.isPending}
                                            className="h-12 px-8 rounded-xl bg-blue-500 hover:bg-blue-400 text-black border border-blue-400 font-black tracking-widest uppercase text-xs shadow-[0_0_20px_rgba(59,130,246,0.2)] transition-all flex items-center"
                                        >
                                            {saveMutation.isPending ? (
                                                <Loader2 size={16} className="animate-spin mr-2" />
                                            ) : (
                                                <Save size={16} className="mr-2" />
                                            )}
                                            {editingUser ? 'Save Changes' : 'Enroll Athlete'}
                                        </Button>
                                    </div>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* View Profile Read-Only Modal */}
                <AnimatePresence>
                    {isViewModalOpen && viewingUser && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={closeViewModal}
                                className="absolute inset-0 bg-black/80 backdrop-blur-md"
                            />

                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                className="relative w-full max-w-2xl bg-[#0A0A0A] border border-white/10 rounded-[40px] shadow-2xl overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 blur-[100px] -mr-32 -mt-32 pointer-events-none" />

                                <div className="relative z-10 flex flex-col h-full max-h-[90vh]">
                                    <div className="p-8 border-b border-white/5 flex justify-between items-center shrink-0">
                                        <div className="flex items-center gap-4">
                                            <div className="w-16 h-16 rounded-2xl bg-[#111] border border-white/10 flex items-center justify-center text-blue-400 font-black shadow-inner text-2xl">
                                                {viewingUser.name?.charAt(0)?.toUpperCase()}
                                            </div>
                                            <div>
                                                <h2 className="text-3xl font-black text-white tracking-tighter">
                                                    {viewingUser.name}
                                                </h2>
                                                <span className={cn(
                                                    "inline-flex items-center px-3 py-1 text-[9px] font-black rounded-lg uppercase tracking-[0.2em] border shadow-sm mt-2",
                                                    viewingUser.isBlocked ? "bg-rose-500/10 text-rose-500 border-rose-500/20" : viewingUser.isActive ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                                )}>
                                                    <span className={cn(
                                                        "w-1.5 h-1.5 rounded-full mr-2",
                                                        viewingUser.isBlocked ? "bg-rose-500" : viewingUser.isActive ? "bg-emerald-500" : "bg-amber-500"
                                                    )} />
                                                    {viewingUser.isBlocked ? 'Blocked' : viewingUser.isActive ? 'Active' : 'Unverified'}
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={closeViewModal}
                                            className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 transition-colors"
                                        >
                                            <X size={18} />
                                        </button>
                                    </div>

                                    <div className="p-8 overflow-y-auto custom-scrollbar flex flex-col gap-8">

                                        {/* Contact Section */}
                                        <div>
                                            <h3 className="text-[10px] uppercase tracking-widest font-black text-slate-500 mb-4 flex items-center gap-2"><UserIcon size={14} /> Contact Information</h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="bg-[#111] border border-white/5 rounded-2xl p-4">
                                                    <p className="text-[10px] uppercase tracking-widest font-black text-blue-400 mb-1">Email Address</p>
                                                    <p className="text-white font-bold">{viewingUser.email || 'N/A'}</p>
                                                </div>
                                                <div className="bg-[#111] border border-white/5 rounded-2xl p-4">
                                                    <p className="text-[10px] uppercase tracking-widest font-black text-blue-400 mb-1">Phone Number</p>
                                                    <p className="text-white font-bold">{viewingUser.phone || 'N/A'}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Personal Section */}
                                        <div>
                                            <h3 className="text-[10px] uppercase tracking-widest font-black text-slate-500 mb-4 flex items-center gap-2"><Calendar size={14} /> Personal Details</h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="bg-[#111] border border-white/5 rounded-2xl p-4">
                                                    <p className="text-[10px] uppercase tracking-widest font-black text-blue-400 mb-1">Gender</p>
                                                    <p className="text-white font-bold">{viewingUser.gender || 'Not specified'}</p>
                                                </div>
                                                <div className="bg-[#111] border border-white/5 rounded-2xl p-4">
                                                    <p className="text-[10px] uppercase tracking-widest font-black text-blue-400 mb-1">Date of Birth</p>
                                                    <p className="text-white font-bold">{viewingUser.dateOfBirth ? new Date(viewingUser.dateOfBirth).toLocaleDateString() : 'N/A'}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Location Section */}
                                        <div>
                                            <h3 className="text-[10px] uppercase tracking-widest font-black text-slate-500 mb-4 flex items-center gap-2"><MapPin size={14} /> Location</h3>
                                            <div className="bg-[#111] border border-white/5 rounded-2xl p-4">
                                                <p className="text-[10px] uppercase tracking-widest font-black text-emerald-400 mb-1">Address</p>
                                                <p className="text-white font-bold tracking-wide">
                                                    {viewingUser.address || ''} {viewingUser.city ? `, ${viewingUser.city}` : ''} {viewingUser.state ? `, ${viewingUser.state}` : ''} {viewingUser.zipCode ? ` ${viewingUser.zipCode}` : ''} {viewingUser.country ? ` ${viewingUser.country}` : ''}
                                                </p>
                                                {!viewingUser.address && !viewingUser.city && <p className="text-slate-500 italic">No location data available.</p>}
                                            </div>
                                        </div>

                                        {/* Roles Section */}
                                        <div>
                                            <h3 className="text-[10px] uppercase tracking-widest font-black text-slate-500 mb-4 flex items-center gap-2"><ShieldAlert size={14} /> Account Roles</h3>
                                            <div className="flex gap-3">
                                                {viewingUser.isAdmin && (
                                                    <span className="bg-amber-500/10 border border-amber-500/20 text-amber-500 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest">Administrator</span>
                                                )}
                                                {viewingUser.isGroundOwner && (
                                                    <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest">Ground Owner</span>
                                                )}
                                                {!viewingUser.isAdmin && !viewingUser.isGroundOwner && (
                                                    <span className="bg-white/5 border border-white/10 text-slate-400 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest">Standard User</span>
                                                )}
                                            </div>
                                        </div>

                                    </div>
                                    <div className="p-8 border-t border-white/5 bg-[#050505] flex justify-end shrink-0">
                                        <Button
                                            onClick={() => { closeViewModal(); openEditModal(viewingUser); }}
                                            className="h-12 px-8 rounded-xl bg-white text-black hover:bg-slate-200 font-black tracking-widest uppercase text-xs transition-all flex items-center gap-2"
                                        >
                                            <EditIcon size={16} /> Edit Profile
                                        </Button>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

            </div>
        </div>
    );
}
