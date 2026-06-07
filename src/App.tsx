import React, { useState, useEffect } from "react";
import { 
  Lock, Mail, User as UserIcon, RefreshCw, Key, ShieldAlert, CheckCircle, 
  HelpCircle, AlertCircle, Plus, Sparkles, LogIn 
} from "lucide-react";

// Import modules
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import DashboardView from "./components/DashboardView";
import WargaView from "./components/WargaView";
import KeluargaView from "./components/KeluargaView";
import IuranView from "./components/IuranView";
import KasView from "./components/KasView";
import SuratView from "./components/SuratView";
import PengaduanView from "./components/PengaduanView";
import InformasiView from "./components/InformasiView";
import PollingView from "./components/PollingView";

import { User, UserRole, Warga, Keluarga, Iuran, PembayaranIuran, KasMasuk, KasKeluar, Surat, Pengaduan, Pengumuman, Agenda, Polling, Notifikasi } from "./types";

export default function App() {
  
  // SESSION AUTH STATES
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("rt_digital_token"));
  const [user, setUser] = useState<User | null>(null);
  
  // ROLE & CURRENT USER VARIABLES (Synchronized with simulation swap)
  const [currentRole, setCurrentRole] = useState<UserRole>("Ketua RT");
  const [currentUsername, setCurrentUsername] = useState<string>("ketuart");
  const [currentWargaId, setCurrentWargaId] = useState<string>("");

  // GENERAL INTERFACES
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // AUTH BIND FORM
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [authUsername, setAuthUsername] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authNik, setAuthNik] = useState("");
  const [authKk, setAuthKk] = useState("");
  const [authFullName, setAuthFullName] = useState("");
  const [authError, setAuthError] = useState("");

  // STATE RESTORIES
  const [wargaList, setWargaList] = useState<Warga[]>([]);
  const [keluargaList, setKeluargaList] = useState<Keluarga[]>([]);
  const [iuranList, setIuranList] = useState<Iuran[]>([]);
  const [pembayaranList, setPembayaranList] = useState<PembayaranIuran[]>([]);
  const [kasInList, setKasInList] = useState<KasMasuk[]>([]);
  const [kasOutList, setKasOutList] = useState<KasKeluar[]>([]);
  const [suratList, setSuratList] = useState<Surat[]>([]);
  const [pengaduanList, setPengaduanList] = useState<Pengaduan[]>([]);
  const [pengumumanList, setPengumumanList] = useState<Pengumuman[]>([]);
  const [agendaList, setAgendaList] = useState<Agenda[]>([]);
  const [pollingList, setPollingList] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<Notifikasi[]>([]);
  
  // Analytics State
  const [analyticsStats, setAnalyticsStats] = useState({
    totalWarga: 0,
    totalKK: 0,
    totalIuranBulanIni: 0,
    totalKas: 0,
    pengaduanAktif: 0,
    suratMenungguApproval: 0
  });

  const [analyticsCharts, setAnalyticsCharts] = useState({
    monthlyFinance: [] as any[],
    iuranBreakdown: [] as any[],
    complaintsBreakdown: [] as any[]
  });

  // Load all databases from server
  const loadDatabaseState = async (tokenOverride?: string) => {
    const bearer = tokenOverride || token;
    if (!bearer) return;

    try {
      setLoading(true);
      const headers = { "Authorization": `Bearer ${bearer}` };

      // Make concurrent API fetches
      const [
        resMe, resWarga, resKeluarga, resIuran, resPembayaran, 
        resKas, resSurat, resPengaduan, resPengumuman, resAgenda, 
        resPolling, resNotif, resAnalytics
      ] = await Promise.all([
        fetch("/api/auth/me", { headers }),
        fetch("/api/warga", { headers }),
        fetch("/api/keluarga", { headers }),
        fetch("/api/iuran", { headers }),
        fetch("/api/iuran/pembayaran", { headers }),
        fetch("/api/kas", { headers }),
        fetch("/api/surat", { headers }),
        fetch("/api/pengaduan", { headers }),
        fetch("/api/pengumuman", { headers }),
        fetch("/api/agenda", { headers }),
        fetch("/api/polling", { headers }),
        fetch("/api/notifikasi", { headers }),
        fetch("/api/analytics/dashboard", { headers })
      ]);

      if (resMe.ok) {
        const uData = await resMe.json();
        setUser(uData);
        // Sync our local simulation roles on load
        setCurrentRole(uData.role);
        setCurrentUsername(uData.username);
        setCurrentWargaId(uData.wargaId || "");
      }

      if (resWarga.ok) setWargaList(await resWarga.json());
      if (resKeluarga.ok) setKeluargaList(await resKeluarga.json());
      if (resIuran.ok) setIuranList(await resIuran.json());
      if (resPembayaran.ok) setPembayaranList(await resPembayaran.json());
      if (resKas.ok) {
        const kas = await resKas.json();
        setKasInList(kas.masuk || []);
        setKasOutList(kas.keluar || []);
      }
      if (resSurat.ok) setSuratList(await resSurat.json());
      if (resPengaduan.ok) setPengaduanList(await resPengaduan.json());
      if (resPengumuman.ok) setPengumumanList(await resPengumuman.json());
      if (resAgenda.ok) setAgendaList(await resAgenda.json());
      if (resPolling.ok) setPollingList(await resPolling.json());
      if (resNotif.ok) setNotifications(await resNotif.json());
      if (resAnalytics.ok) {
        const an = await resAnalytics.json();
        setAnalyticsStats(an.stats);
        setAnalyticsCharts(an.charts);
      }

    } catch (e) {
      console.error("API error loading server state", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadDatabaseState();
    } else {
      setLoading(false);
    }
  }, [token]);

  // Handle live role swap, updating credentials to sync queries header correctly
  useEffect(() => {
    if (token && user) {
      // Re-fetch everything to ensure proper permissions filter is run on server
      loadDatabaseState();
    }
  }, [currentRole]);

  // LOGIN REQUEST
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (!authUsername || !authPassword) {
      setAuthError("Harap isi semua kolom login.");
      return;
    }

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: authUsername, password: authPassword })
      });

      const data = await response.json();
      if (!response.ok) {
        setAuthError(data.error || "Gagal masuk. Periksa username dan password anda.");
        return;
      }

      localStorage.setItem("rt_digital_token", data.token);
      setToken(data.token);
      await loadDatabaseState(data.token);
      
      setAuthUsername("");
      setAuthPassword("");
    } catch (e) {
      setAuthError("Koneksi gagal. Layanan server mati/error.");
    }
  };

  // QUICK SELECT LOGIN CREDENTIALS
  const handleQuickLogin = (uname: string, pass: string) => {
    setAuthUsername(uname);
    setAuthPassword(pass);
  };

  // REGISTER REQUEST
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (!authUsername || !authPassword || !authNik || !authFullName) {
      setAuthError("Kolom Username, Password, NIK, dan Nama Lengkap wajib diisi.");
      return;
    }

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: authUsername,
          password: authPassword,
          email: authEmail,
          nik: authNik,
          nomor_kk: authKk || "3273012345670001",
          nama_lengkap: authFullName,
        })
      });

      const data = await response.json();
      if (!response.ok) {
        setAuthError(data.error || "Kualifikasi pendaftaran tidak terpenuhi.");
        return;
      }

      // Automatically log in
      localStorage.setItem("rt_digital_token", data.token);
      setToken(data.token);
      await loadDatabaseState(data.token);

      // Reset
      setIsRegisterMode(false);
      setAuthUsername("");
      setAuthPassword("");
      setAuthEmail("");
      setAuthNik("");
      setAuthFullName("");
    } catch (err) {
      setAuthError("Connection fault inside registration tunnel.");
    }
  };

  // LOGOUT REQUEST
  const handleLogout = () => {
    localStorage.removeItem("rt_digital_token");
    setToken(null);
    setUser(null);
    setActiveMenu("dashboard");
  };

  // ===================================
  // --- SUBMODULE OPERATIONAL HANDLERS ---
  // ===================================

  const requestHeaders = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  };

  // Warga API Action Triggers
  const handleAddWarga = async (wData: any) => {
    try {
      const res = await fetch("/api/warga", {
        method: "POST",
        headers: requestHeaders,
        body: JSON.stringify(wData)
      });
      if (res.ok) {
        loadDatabaseState();
      } else {
        const errorMsg = await res.json();
        alert(`Gagal: ${errorMsg.error}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateWarga = async (id: string, updates: any) => {
    try {
      const res = await fetch(`/api/warga/${id}`, {
        method: "PUT",
        headers: requestHeaders,
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteWarga = async (id: string) => {
    try {
      const res = await fetch(`/api/warga/${id}`, {
        method: "DELETE",
        headers: requestHeaders
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Keluarga (KK) API Actions
  const handleAddKeluarga = async (kData: any) => {
    try {
      const res = await fetch("/api/keluarga", {
        method: "POST",
        headers: requestHeaders,
        body: JSON.stringify(kData)
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateKeluarga = async (id: string, updates: any) => {
    try {
      const res = await fetch(`/api/keluarga/${id}`, {
        method: "PUT",
        headers: requestHeaders,
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteKeluarga = async (id: string) => {
    try {
      const res = await fetch(`/api/keluarga/${id}`, {
        method: "DELETE",
        headers: requestHeaders
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Iuran & Billing Action triggers
  const handleGenerateIuran = async (iData: any) => {
    try {
      const res = await fetch("/api/iuran", {
        method: "POST",
        headers: requestHeaders,
        body: JSON.stringify(iData)
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUploadBukti = async (id: string, base64: string) => {
    try {
      const res = await fetch(`/api/iuran/pembayaran/${id}/bayar`, {
        method: "POST",
        headers: requestHeaders,
        body: JSON.stringify({ bukti_transfer: base64 })
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleVerifyPembayaran = async (id: string, status: "Lunas" | "Belum Bayar") => {
    try {
      const res = await fetch(`/api/iuran/pembayaran/${id}/verifikasi`, {
        method: "POST",
        headers: requestHeaders,
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Kas RT Book API actions
  const handleAddKasMasuk = async (kmData: any) => {
    try {
      const res = await fetch("/api/kas/masuk", {
        method: "POST",
        headers: requestHeaders,
        body: JSON.stringify(kmData)
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddKasKeluar = async (kkData: any) => {
    try {
      const res = await fetch("/api/kas/keluar", {
        method: "POST",
        headers: requestHeaders,
        body: JSON.stringify(kkData)
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteKasMasuk = async (id: string) => {
    try {
      const res = await fetch(`/api/kas/masuk/${id}`, {
        method: "DELETE",
        headers: requestHeaders
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteKasKeluar = async (id: string) => {
    try {
      const res = await fetch(`/api/kas/keluar/${id}`, {
        method: "DELETE",
        headers: requestHeaders
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Surat Menyurat triggers
  const handleAddSurat = async (sData: any) => {
    try {
      const res = await fetch("/api/surat", {
        method: "POST",
        headers: requestHeaders,
        body: JSON.stringify(sData)
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateStatusSurat = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/surat/${id}/status`, {
        method: "PUT",
        headers: requestHeaders,
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteSurat = async (id: string) => {
    try {
      const res = await fetch(`/api/surat/${id}`, {
        method: "DELETE",
        headers: requestHeaders
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Complaints aduan triggers
  const handleAddPengaduan = async (pData: any) => {
    try {
      const res = await fetch("/api/pengaduan", {
        method: "POST",
        headers: requestHeaders,
        body: JSON.stringify(pData)
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdatePengaduan = async (id: string, updates: any) => {
    try {
      const res = await fetch(`/api/pengaduan/${id}`, {
        method: "PUT",
        headers: requestHeaders,
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeletePengaduan = async (id: string) => {
    try {
      const res = await fetch(`/api/pengaduan/${id}`, {
        method: "DELETE",
        headers: requestHeaders
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Announcements & Agenda Action triggers
  const handleAddPengumuman = async (pnmData: any) => {
    try {
      const res = await fetch("/api/pengumuman", {
        method: "POST",
        headers: requestHeaders,
        body: JSON.stringify(pnmData)
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddAgenda = async (agData: any) => {
    try {
      const res = await fetch("/api/agenda", {
        method: "POST",
        headers: requestHeaders,
        body: JSON.stringify(agData)
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeletePengumuman = async (id: string) => {
    try {
      const res = await fetch(`/api/pengumuman/${id}`, {
        method: "DELETE",
        headers: requestHeaders
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteAgenda = async (id: string) => {
    try {
      const res = await fetch(`/api/agenda/${id}`, {
        method: "DELETE",
        headers: requestHeaders
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Cast Live Polling votes
  const handleCastVote = async (pId: string, choice: string) => {
    try {
      const res = await fetch(`/api/polling/${pId}/vote`, {
        method: "POST",
        headers: requestHeaders,
        body: JSON.stringify({ pilihan: choice })
      });
      if (res.ok) {
        loadDatabaseState();
      } else {
        const errorMsg = await res.json();
        alert(errorMsg.error || "Gagal menyuara.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Add a newly structured poll
  const handleAddPolling = async (pData: any) => {
    try {
      const res = await fetch("/api/polling", {
        method: "POST",
        headers: requestHeaders,
        body: JSON.stringify(pData)
      });
      if (res.ok) {
        loadDatabaseState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Mark single Notification read
  const handleMarkNotifRead = async (id: string) => {
    try {
      const res = await fetch(`/api/notifikasi/${id}/read`, {
        method: "POST",
        headers: requestHeaders
      });
      if (res.ok) {
        setNotifications(prev => 
          prev.map(n => n.id === id ? { ...n, status: "Dibaca" as const } : n)
        );
      }
    } catch (e) {
      console.error(e);
    }
  };


  // --- MAIN LAYOUT RENDER ---

  const getActiveMenuTitle = () => {
    switch (activeMenu) {
      case "dashboard": return "Dashboard Analitik";
      case "warga": return "Kelola Data Warga";
      case "keluarga": return "Arsip Kartu Keluarga (KK)";
      case "iuran": return "Iuran & Tagihan Warga";
      case "kas": return "Mutasi Buku Kas RT";
      case "surat": return "Surat Pengantar RT";
      case "pengaduan": return "Portal Aduan Warga";
      case "pengumuman":
      case "agenda": return "Informasi & Kalender Agenda";
      case "polling": return "Polling & Jajak Pendapat";
      default: return "Portal RT Digital";
    }
  };

  // 1. IS SECURING / GATED LOGIN SCENARIO
  if (!token) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
        
        <div id="login-form-card" className="sm:mx-auto sm:w-full sm:max-w-md bg-white border border-neutral-100 rounded-2xl shadow-xl p-8">
          
          {/* Logo visual badge decoration */}
          <div className="flex justify-center flex-col items-center mb-6">
            <div className="h-12 w-12 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-black text-2xl shadow">
              R
            </div>
            <h2 className="text-xl font-bold font-sans text-gray-950 mt-3 tracking-tight">RT Digital</h2>
            <p className="text-xs text-neutral-450 uppercase tracking-widest font-bold mt-1">Portal Lingkungan Moderen</p>
          </div>

          <div className="flex bg-neutral-100 p-1 rounded-lg mb-6 text-xs font-bold text-neutral-500">
            <button
              onClick={() => {
                setIsRegisterMode(false);
                setAuthError("");
              }}
              className={`flex-1 py-1.5 rounded transition-all ${!isRegisterMode ? "bg-white text-emerald-800 shadow-2xs" : ""}`}
            >
              Masuk Akun
            </button>
            <button
              onClick={() => {
                setIsRegisterMode(true);
                setAuthError("");
              }}
              className={`flex-1 py-1.5 rounded transition-all ${isRegisterMode ? "bg-white text-emerald-800 shadow-2xs" : ""}`}
            >
              Registrasi Warga Baru
            </button>
          </div>

          {authError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {/* DYNAMIC FORMS ACCORDING TO AUTH MODES */}
          {!isRegisterMode ? (
            
            // FORM 1: LOGIN SESSION SUBMIT
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Username Akun
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
                  <input
                    type="text"
                    required
                    value={authUsername}
                    onChange={(e) => setAuthUsername(e.target.value)}
                    placeholder="Masukkan username..."
                    className="w-full pl-9 pr-4 py-2 border border-neutral-205 rounded-lg text-xs text-neutral-700 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
                  <input
                    type="password"
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Masukkan password..."
                    className="w-full pl-9 pr-4 py-2 border border-neutral-205 rounded-lg text-xs text-neutral-700 bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-700 text-white hover:bg-emerald-800 rounded-lg text-xs font-bold transition-all shadow cursor-pointer mt-2"
              >
                Masuk Portal RT Digital
              </button>

              {/* QUICK REGISTER PRESEEDING DATA CHRONICLES FOR USER EXPERIENCE */}
              <div className="mt-8 pt-5 border-t border-neutral-100">
                <p className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider mb-2.5">
                  Klik Cepat Simulasi Login:
                </p>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <button
                    type="button"
                    onClick={() => handleQuickLogin("ketuart", "admin123")}
                    className="p-1 px-2 border border-amber-250 bg-amber-50/55 rounded hover:bg-amber-100 text-amber-900 font-semibold text-left"
                  >
                    👑 Ketua RT (admin123)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickLogin("sekretaris", "sek123")}
                    className="p-1 px-2 border border-blue-200 bg-blue-50/50 rounded hover:bg-blue-100/70 text-blue-900 font-semibold text-left"
                  >
                    📝 Sekretaris (sek123)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickLogin("bendahara", "ben123")}
                    className="p-1 px-2 border border-emerald-250 bg-emerald-50/55 rounded hover:bg-emerald-100 text-emerald-900 font-semibold text-left"
                  >
                    💰 Bendahara (ben123)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickLogin("budisantoso", "warga123")}
                    className="p-1 px-2 border border-neutral-250 bg-neutral-50 rounded hover:bg-neutral-150 text-neutral-800 font-semibold text-left"
                  >
                    👨 Warga: Budi (warga123)
                  </button>
                </div>
              </div>

            </form>

          ) : (
            
            // FORM 2: DETAILED REGISTER CHRONOS
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Nama Lengkap Pemohon (Sesuai KTP) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={authFullName}
                  onChange={(e) => setAuthFullName(e.target.value)}
                  placeholder="Mis: JONI ISKANDAR"
                  className="w-full border border-neutral-200 p-2 rounded-lg text-xs fill-white focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                    NIK KTP <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={16}
                    value={authNik}
                    onChange={(e) => setAuthNik(e.target.value)}
                    placeholder="16 Digit Angka"
                    className="w-full border border-neutral-200 p-2 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                    Nomor KK
                  </label>
                  <input
                    type="text"
                    value={authKk}
                    onChange={(e) => setAuthKk(e.target.value)}
                    placeholder="3273xxxxxxxxxxxx"
                    className="w-full border border-neutral-200 p-2 rounded-lg text-xs"
                  />
                </div>

              </div>

              <div className="grid grid-cols-2 gap-3">
                
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    value={authUsername}
                    onChange={(e) => setAuthUsername(e.target.value)}
                    placeholder="Gunakan huruf kecil"
                    className="w-full border border-neutral-200 p-2 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                    Sandi Akun
                  </label>
                  <input
                    type="password"
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Sandi privasi"
                    className="w-full border border-neutral-200 p-2 rounded-lg text-xs"
                  />
                </div>

              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Surel / Email Aktif
                </label>
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="name@email.com"
                  className="w-full border border-neutral-200 p-2 rounded-lg text-xs focus:outline-hidden"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 shadow-sm cursor-pointer"
              >
                Kirim Pendaftaran Warga
              </button>

            </form>
          )}

        </div>

      </div>
    );
  }

  // 2. IS LOGGED IN SECURE DASHBOARD VIEW ASSEMBLY
  return (
    <div id="application-guts" className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      
      {/* Dynamic left sidebar layout */}
      <Sidebar
        activeMenu={activeMenu}
        setActiveMenu={setActiveMenu}
        userRole={currentRole}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
        onLogout={handleLogout}
        username={currentUsername}
      />

      {/* Main panel execution framework */}
      <div className="flex-1 flex flex-col min-h-screen max-w-full overflow-hidden">
        
        {/* Dynamic header navbar display */}
        <Topbar
          activeMenu={activeMenu}
          userRole={currentRole}
          setUserRole={setCurrentRole}
          username={currentUsername}
          setUsername={setCurrentUsername}
          setWargaId={setCurrentWargaId}
          isMobileOpen={isMobileSidebarOpen}
          setIsMobileOpen={setIsMobileSidebarOpen}
          notifications={notifications}
          onMarkNotifRead={handleMarkNotifRead}
          activeMenuTitle={getActiveMenuTitle()}
        />

        {/* Dynamic content core pane based on current path */}
        <main className="p-6 md:p-8 flex-1 overflow-y-auto max-w-7xl w-full mx-auto">
          {loading ? (
            <div className="h-96 flex flex-col items-center justify-center text-neutral-400 gap-3">
              <RefreshCw className="h-8 w-8 animate-spin text-emerald-700" />
              <span className="text-xs font-bold tracking-wider uppercase">Mensinkronisasikan basis data RT digital...</span>
            </div>
          ) : (
            <>
              {activeMenu === "dashboard" && (
                <DashboardView
                  stats={analyticsStats}
                  charts={analyticsCharts}
                  announcements={pengumumanList}
                  agendas={agendaList}
                  userRole={currentRole}
                  setActiveMenu={setActiveMenu}
                />
              )}

              {activeMenu === "warga" && (
                <WargaView
                  wargaList={wargaList}
                  onAddWarga={handleAddWarga}
                  onUpdateWarga={handleUpdateWarga}
                  onDeleteWarga={handleDeleteWarga}
                  userRole={currentRole}
                />
              )}

              {activeMenu === "keluarga" && (
                <KeluargaView
                  keluargaList={keluargaList}
                  wargaList={wargaList}
                  onAddKeluarga={handleAddKeluarga}
                  onUpdateKeluarga={handleUpdateKeluarga}
                  onDeleteKeluarga={handleDeleteKeluarga}
                  userRole={currentRole}
                />
              )}

              {activeMenu === "iuran" && (
                <IuranView
                  iuranList={iuranList}
                  pembayaranList={pembayaranList}
                  wargaList={wargaList}
                  onGenerateIuran={handleGenerateIuran}
                  onUploadBukti={handleUploadBukti}
                  onVerifyPembayaran={handleVerifyPembayaran}
                  userRole={currentRole}
                  wargaId={currentWargaId}
                />
              )}

              {activeMenu === "kas" && (
                <KasView
                  kasMasuk={kasInList}
                  kasKeluar={kasOutList}
                  onAddKasMasuk={handleAddKasMasuk}
                  onAddKasKeluar={handleAddKasKeluar}
                  onDeleteKasMasuk={handleDeleteKasMasuk}
                  onDeleteKasKeluar={handleDeleteKasKeluar}
                  userRole={currentRole}
                />
              )}

              {activeMenu === "surat" && (
                <SuratView
                  suratList={suratList}
                  wargaList={wargaList}
                  onAddSurat={handleAddSurat}
                  onUpdateStatusSurat={handleUpdateStatusSurat}
                  onDeleteSurat={handleDeleteSurat}
                  userRole={currentRole}
                  username={currentUsername}
                />
              )}

              {activeMenu === "pengaduan" && (
                <PengaduanView
                  pengaduanList={pengaduanList}
                  onAddPengaduan={handleAddPengaduan}
                  onUpdatePengaduan={handleUpdatePengaduan}
                  onDeletePengaduan={handleDeletePengaduan}
                  userRole={currentRole}
                  username={currentUsername}
                />
              )}

              {activeMenu === "pengumuman" && (
                <InformasiView
                  pengumumanList={pengumumanList}
                  agendaList={agendaList}
                  onAddPengumuman={handleAddPengumuman}
                  onAddAgenda={handleAddAgenda}
                  onDeletePengumuman={handleDeletePengumuman}
                  onDeleteAgenda={handleDeleteAgenda}
                  userRole={currentRole}
                />
              )}

              {activeMenu === "agenda" && (
                <InformasiView
                  pengumumanList={pengumumanList}
                  agendaList={agendaList}
                  onAddPengumuman={handleAddPengumuman}
                  onAddAgenda={handleAddAgenda}
                  onDeletePengumuman={handleDeletePengumuman}
                  onDeleteAgenda={handleDeleteAgenda}
                  userRole={currentRole}
                />
              )}

              {activeMenu === "polling" && (
                <PollingView
                  pollingList={pollingList}
                  onAddPolling={handleAddPolling}
                  onCastVote={handleCastVote}
                  userRole={currentRole}
                  userId={user ? user.id : "u-w1"}
                />
              )}
            </>
          )}
        </main>

        {/* Global copyright footer block */}
        <footer className="py-4 border-t border-neutral-100 bg-white text-center text-[10px] text-neutral-400 font-bold tracking-wide">
          © {new Date().getFullYear()} RT Digital Applet. Diarsip untuk RT 01 RW 03 Tamansari, Bandung. All Rights Reserved.
        </footer>

      </div>

    </div>
  );
}
