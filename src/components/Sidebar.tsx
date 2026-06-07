import React from "react";
import { 
  Users, Home, FileText, DollarSign, TrendingUp, 
  Megaphone, Calendar, Vote, HelpCircle, LogOut 
} from "lucide-react";
import { UserRole } from "../types";

interface SidebarProps {
  activeMenu: string;
  setActiveMenu: (menu: string) => void;
  userRole: UserRole;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
  onLogout: () => void;
  username: string;
}

export default function Sidebar({ 
  activeMenu, 
  setActiveMenu, 
  userRole, 
  isMobileOpen, 
  setIsMobileOpen,
  onLogout,
  username
}: SidebarProps) {
  
  // Define full menu structure and restrict access by role
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: Home, roles: ["Warga", "Ketua RT", "Sekretaris", "Bendahara"] },
    { id: "warga", label: "Data Warga", icon: Users, roles: ["Ketua RT", "Sekretaris"] },
    { id: "keluarga", label: "Kartu Keluarga", icon: Home, roles: ["Ketua RT", "Sekretaris"] },
    { id: "iuran", label: "Iuran & Tagihan", icon: DollarSign, roles: ["Warga", "Ketua RT", "Bendahara"] },
    { id: "kas", label: "Kas RT", icon: TrendingUp, roles: ["Ketua RT", "Bendahara"] },
    { id: "surat", label: "Surat Menyurat", icon: FileText, roles: ["Warga", "Ketua RT", "Sekretaris"] },
    { id: "pengaduan", label: "Pengaduan Warga", icon: HelpCircle, roles: ["Warga", "Ketua RT", "Sekretaris"] },
    { id: "pengumuman", label: "Pengumuman", icon: Megaphone, roles: ["Warga", "Ketua RT", "Sekretaris"] },
    { id: "agenda", label: "Agenda Kegiatan", icon: Calendar, roles: ["Warga", "Ketua RT", "Sekretaris"] },
    { id: "polling", label: "Polling Warga", icon: Vote, roles: ["Warga", "Ketua RT", "Sekretaris"] }
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(userRole));

  const handleMenuClick = (id: string) => {
    setActiveMenu(id);
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* Background overlay for mobile */}
      {isMobileOpen && (
        <div 
          id="sidebar-overlay"
          className="fixed inset-0 bg-neutral-900/30 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar container */}
      <aside 
        id="sidebar-container"
        className={`fixed top-0 bottom-0 left-0 bg-white border-r border-neutral-100 w-64 z-50 transform lg:transform-none transition-transform duration-300 ease-in-out lg:static lg:block flex flex-col justify-between
          ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div>
          {/* Logo Brand Header */}
          <div className="h-16 flex items-center justify-between px-6 border-b border-neutral-100">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                R
              </div>
              <div>
                <span className="font-sans font-bold text-gray-900 tracking-tight text-lg">RT Digital</span>
                <span className="block text-[10px] text-emerald-600 uppercase font-bold tracking-widest leading-none">Rukun Tetangga</span>
              </div>
            </div>
          </div>

          {/* Logged in User Badge */}
          <div className="px-6 py-4 border-b border-neutral-50 bg-neutral-50/50">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center font-bold text-emerald-700 uppercase">
                {username ? username.slice(0, 2) : "US"}
              </div>
              <div className="overflow-hidden">
                <p className="font-semibold text-xs text-gray-900 truncate">@{username}</p>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 tracking-wide mt-1">
                  {userRole}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="p-4 space-y-1 overflow-y-auto max-h-[60vh]">
            {filteredMenu.map(item => {
              const Icon = item.icon;
              const isActive = activeMenu === item.id;
              return (
                <button
                  key={item.id}
                  id={`menu-btn-${item.id}`}
                  onClick={() => handleMenuClick(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all group duration-200
                    ${isActive 
                      ? "bg-emerald-50 text-emerald-800 shadow-xs" 
                      : "text-neutral-500 hover:bg-neutral-50 hover:text-gray-900"}`}
                >
                  <Icon 
                    className={`h-4.5 w-4.5 transition-colors
                      ${isActive ? "text-emerald-700" : "text-neutral-400 group-hover:text-gray-900"}`} 
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-neutral-100">
          <button
            id="sidebar-logout-btn"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50/80 hover:text-rose-700 transition-colors"
          >
            <LogOut className="h-4.5 w-4.5" />
            <span>Keluar Sesi</span>
          </button>
        </div>
      </aside>
    </>
  );
}
