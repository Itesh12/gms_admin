import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import {
    LayoutDashboard,
    MapPin,
    CalendarCheck,
    Users,
    Clock,
    LogOut,
    X,
    Settings,
    Tags,
    Image,
    MessageSquare,
    Bell,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Grounds', path: '/grounds', icon: MapPin },
    { name: 'Slots', path: '/slots', icon: Clock },
    { name: 'Bookings', path: '/bookings', icon: CalendarCheck },
    { name: 'Users', path: '/users', icon: Users },
    { name: 'Categories', path: '/categories', icon: Tags },
    { name: 'Banners', path: '/banners', icon: Image },
    { name: 'Feedback', path: '/feedback', icon: MessageSquare },
    { name: 'Notifications', path: '/notifications', icon: Bell },
    { name: 'Legal & Policies', path: '/settings/legal', icon: Settings },
];

export default function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
    const pathname = usePathname();
    const { logout } = useAuth();

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar container - Floating Bento Style */}
            <aside
                className={cn(
                    "fixed top-4 bottom-4 left-4 z-50 w-64 rounded-3xl bg-[#0A0A0A]/90 backdrop-blur-xl text-slate-300 transition-transform duration-500 ease-in-out lg:translate-x-0 flex flex-col border border-white/[0.08] shadow-[var(--shadow-bento)]",
                    isOpen ? "translate-x-0" : "-translate-x-[120%]"
                )}
            >
                <div className="h-20 flex items-center justify-between px-6 shrink-0">
                    <span className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-[var(--shadow-glow)]">
                            <span className="text-black font-black text-sm">G</span>
                        </div>
                        GetMySport
                    </span>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="p-1 rounded-full text-slate-500 hover:text-white hover:bg-white/10 lg:hidden transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto py-6 px-4 flex flex-col gap-1.5 scrollbar-hide">
                    <p className="px-2 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Main Menu</p>
                    {menuItems.map((item) => {
                        const isActive = pathname.startsWith(item.path);
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.name}
                                href={item.path}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-3 rounded-2xl transition-all duration-300 group relative",
                                    isActive
                                        ? "bg-white/10 text-white font-medium shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] border border-white/5"
                                        : "hover:bg-white/[0.03] hover:text-white text-slate-400 border border-transparent"
                                )}
                                onClick={() => setIsOpen(false)}
                            >
                                <Icon
                                    size={18}
                                    strokeWidth={isActive ? 2.5 : 2}
                                    className={cn(
                                        "transition-all duration-300",
                                        isActive ? "text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)] scale-110" : "group-hover:text-white"
                                    )}
                                />
                                <span className="tracking-wide text-sm">{item.name}</span>
                                {isActive && (
                                    <span className="absolute right-3 w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 mt-auto">
                    <button
                        onClick={logout}
                        className="flex items-center gap-3 w-full px-4 py-3 rounded-2xl text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 border border-transparent hover:border-rose-500/20 transition-all duration-300 font-medium text-sm group"
                    >
                        <LogOut size={18} className="group-hover:scale-110 transition-transform" />
                        Sign Out
                    </button>
                </div>
            </aside>
        </>
    );
}
