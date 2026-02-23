import { Menu, Bell, Search } from 'lucide-react';

interface HeaderProps {
    onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
    return (
        <header className="h-20 flex items-center justify-between px-4 md:px-8 shrink-0 z-10 sticky top-0 bg-transparent pt-4">
            <div className="flex items-center gap-4 w-full">
                <button
                    onClick={onMenuClick}
                    className="p-2.5 rounded-xl text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 lg:hidden transition-all border border-white/10 shadow-lg"
                    aria-label="Open menu"
                >
                    <Menu size={20} />
                </button>

                {/* Modern subtle breadcrumb / title instead of large text */}
                <div className="hidden lg:flex items-center gap-2 text-sm font-medium text-slate-500 bg-white/5 px-4 py-2 rounded-full border border-white/5 backdrop-blur-md">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                    <span>System Status: Online</span>
                </div>

                <div className="flex-1 flex justify-end items-center gap-4">
                    {/* Command Search Bar - Ultra Modern */}
                    <div className="hidden md:flex relative group w-64">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 group-focus-within:text-emerald-400 transition-colors">
                            <Search size={16} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search (Cmd+K)"
                            className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-white/20 focus:bg-white/10 transition-all placeholder:text-slate-500 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]"
                        />
                    </div>

                    <button className="p-2.5 rounded-full text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 transition-all relative border border-white/10 shadow-lg">
                        <Bell size={18} />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full shadow-[0_0_10px_rgba(244,63,94,1)]"></span>
                    </button>

                    <button className="flex items-center gap-2 p-1 rounded-full bg-white/5 hover:bg-white/10 transition-all border border-white/10 shadow-lg group">
                        <img
                            src="https://api.dicebear.com/7.x/notionists/svg?seed=Admin&backgroundColor=10b981"
                            alt="Admin Profile"
                            className="w-8 h-8 rounded-full bg-emerald-500/20 group-hover:scale-105 transition-transform"
                        />
                    </button>
                </div>
            </div>
        </header>
    );
}
