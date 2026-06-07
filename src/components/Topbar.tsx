import React, { useState, useEffect } from "react";
import { Bell, Menu, X, Check, RefreshCw } from "lucide-react";
import { UserRole, Notifikasi } from "../types";

interface TopbarProps {
  activeMenu: string;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  username: string;
  setUsername: (name: string) => void;
  setWargaId: (wId: string) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
  notifications: Notifikasi[];
  onMarkNotifRead: (id: string) => void;
  activeMenuTitle: string;
}

export default function Topbar({
  activeMenu,
  userRole,
  setUserRole,
  username,
  setUsername,
  setWargaId,
  isMobileOpen,
  setIsMobileOpen,
  notifications,
  onMarkNotifRead,
  activeMenuTitle
}: TopbarProps) {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isRolePanelOpen, setIsRolePanelOpen] = useState(false);

  const unreadNotifs = notifications.filter(n => n.status === "Belum Dibaca");

  // Handle immediate user details update when role is swapped for demo purposes
  const handleRoleSimulation = (role: UserRole) => {
    setUserRole(role);
    setIsRolePanelOpen(false);

    // Map to representative mock usernames in the seeded DB
    if (role === "Ketua RT") {
      setUsername("ketuart");
      setWargaId("");
    } else if (role === "Sekretaris") {
      setUsername("sekretaris");
      setWargaId("");
    } else if (role === "Bendahara") {
      setUsername("bendahara");
      setWargaId("");
    } else {
      setUsername("budisantoso");
      setWargaId("w-1"); // Budi Santoso
    }
  };

  return (
    <header className="h-16 border-b border-neutral-100 bg-white px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-4">
        {/* Mobile menu Toggle */}
        <button
          id="mobile-nav-toggle"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-500 hover:text-neutral-900 transition-colors"
        >
          {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {/* Dynamic Nav Breadcrumb */}
        <div className="hidden sm:block">
          <p className="text-xs text-neutral-400 font-medium">RT 01 / RW 03 Kelurahan Tamansari</p>
          <h1 className="font-sans font-bold text-gray-900 leading-tight tracking-tight text-lg">
            {activeMenuTitle}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* ROLE SIMULATION BADGE & DETAILED PANEL */}
        <div className="relative">
          <button
            id="role-panel-toggle"
            onClick={() => setIsRolePanelOpen(!isRolePanelOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200/50 hover:bg-amber-100 transition-all shadow-2xs"
          >
            <RefreshCw className="h-3 w-3 animate-spin duration-1000" />
            <span className="hidden md:inline">Simulasi Role:</span>
            <span>{userRole}</span>
          </button>

          {isRolePanelOpen && (
            <div 
              id="role-panel-dropdown"
              className="absolute right-0 mt-2 w-64 bg-white border border-neutral-100 rounded-xl shadow-xl z-50 p-3"
            >
              <p className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 mb-2 px-2">
                Pilih Akun Simulasi
              </p>
              <div className="space-y-1">
                {(["Warga", "Ketua RT", "Sekretaris", "Bendahara"] as UserRole[]).map(r => {
                  const roleActive = userRole === r;
                  return (
                    <button
                      key={r}
                      onClick={() => handleRoleSimulation(r)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg font-medium text-left transition-colors
                        ${roleActive 
                          ? "bg-amber-5 text-amber-900 font-semibold" 
                          : "text-gray-600 hover:bg-neutral-50"}`}
                    >
                      <div>
                        <p>{r}</p>
                        <span className="text-[9px] text-neutral-400 block font-normal">
                          {r === "Ketua RT" && "@ketuart (Full Control)"}
                          {r === "Sekretaris" && "@sekretaris (Keanggotaan)"}
                          {r === "Bendahara" && "@bendahara (Kolektor Iuran)"}
                          {r === "Warga" && "@budisantoso (Warga RT)"}
                        </span>
                      </div>
                      {roleActive && <Check className="h-3.5 w-3.5 text-amber-700" />}
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 pt-2 border-t border-neutral-55 text-[10px] text-neutral-500 leading-normal px-2">
                *Klik kapan saja untuk berpindah tingkat hak akses secara langsung.
              </div>
            </div>
          )}
        </div>

        {/* NOTIFICATION DROP-DOWN Trigger */}
        <div className="relative">
          <button
            id="notification-bell-btn"
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="p-2 rounded-full border border-neutral-100 hover:bg-neutral-50 hover:text-gray-900 text-neutral-500 relative transition-colors shadow-2xs"
          >
            <Bell className="h-4.5 w-4.5" />
            {unreadNotifs.length > 0 && (
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-rose-500 animate-pulse border border-white" />
            )}
          </button>

          {isNotifOpen && (
            <div 
              id="notification-dropdown"
              className="absolute right-0 mt-2 w-80 bg-white border border-neutral-100 rounded-xl shadow-xl z-50 overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-neutral-100 bg-neutral-50 flex items-center justify-between">
                <span className="font-bold text-xs text-gray-900 font-sans">Pemberitahuan</span>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded-full">
                  {unreadNotifs.length} Baru
                </span>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-neutral-50">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-neutral-400">
                    Tidak ada pemberitahuan baru.
                  </div>
                ) : (
                  notifications.map(n => {
                    const isUnread = n.status === "Belum Dibaca";
                    return (
                      <div 
                        key={n.id} 
                        className={`p-3.5 transition-colors text-left ${isUnread ? "bg-emerald-50/20" : "bg-white"}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className={`text-xs font-bold font-sans ${isUnread ? "text-emerald-900" : "text-gray-850"}`}>
                            {n.judul}
                          </span>
                          {isUnread && (
                            <button
                              title="Tandai telah dibaca"
                              onClick={() => {
                                onMarkNotifRead(n.id);
                              }}
                              className="text-[10px] text-emerald-700 hover:text-emerald-900 bg-emerald-50 px-1 py-0.5 rounded-sm flex items-center gap-0.5"
                            >
                              <Check className="h-2.5 w-2.5" /> Baca
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-neutral-500 mt-1 leading-normal">{n.pesan}</p>
                        <span className="text-[9px] text-neutral-400 block mt-2">
                          {new Date(n.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* User initials bubble display */}
        <div className="h-8 w-8 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-xs shadow-2xs uppercase">
          {username ? username.slice(0, 2) : "US"}
        </div>
      </div>
    </header>
  );
}
