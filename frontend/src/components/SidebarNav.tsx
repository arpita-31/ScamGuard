import React, { useState } from "react";
import {
  BookOpen,
  History,
  Home,
  Info,
  Menu,
  MessageSquareCode,
  ScanSearch,
  Shield,
  X,
} from "lucide-react";
import type { NavPage } from "../types/scamguard";

interface SidebarNavProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
}

const NAV_ITEMS: { id: NavPage; label: string; icon: React.ElementType }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "scanner", label: "Scan Content", icon: ScanSearch },
  { id: "history", label: "Scan History", icon: History },
  { id: "assistant", label: "Security Assistant", icon: MessageSquareCode },
  { id: "awareness", label: "Awareness Center", icon: BookOpen },
  { id: "about", label: "About", icon: Info },
];

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activePage,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (page: NavPage) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-3 bg-navy-950/90 backdrop-blur-md border-b border-slate-800/80">
        <button
          onClick={() => handleSelect("home")}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-bold text-white leading-tight">
              ScamGuard AI
            </div>
            <div className="text-[10px] text-slate-400">
              Don't Trust. Verify.
            </div>
          </div>
        </button>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation menu"
          className="p-2 rounded-lg text-slate-300 hover:bg-slate-800/70"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-30 top-[57px] bg-navy-950/95 backdrop-blur-md p-4">
          <nav className="space-y-1.5">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activePage === id;
              return (
                <button
                  key={id}
                  onClick={() => handleSelect(id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? "bg-blue-500/15 text-blue-300 border border-blue-500/30"
                      : "text-slate-300 hover:bg-slate-800/60"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Compact Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 bg-navy-900/60 border-r border-slate-800/80 px-3 py-5">
        <button
          onClick={() => handleSelect("home")}
          className="flex items-center gap-2.5 px-2 mb-7 text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-sm">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-sm font-bold text-white tracking-tight">
              ScamGuard AI
            </div>
            <div className="text-[11px] text-slate-400">
              Don't Trust. Verify.
            </div>
          </div>
        </button>

        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activePage === id;
            return (
              <button
                key={id}
                onClick={() => handleSelect(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-500/15 text-blue-300 border border-blue-500/30"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto pt-4 border-t border-slate-800/80 px-2">
          <p className="text-[11px] text-slate-500 leading-relaxed">
            India Cyber Helpline: <span className="text-slate-300 font-semibold">1930</span>
            <br />
            Never share OTPs or UPI PINs.
          </p>
        </div>
      </aside>
    </>
  );
};
