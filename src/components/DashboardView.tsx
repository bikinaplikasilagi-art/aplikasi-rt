import React from "react";
import { 
  Users, Home, DollarSign, TrendingUp, AlertTriangle, 
  FileCheck, Megaphone, Calendar, ArrowUpRight, ArrowDownRight 
} from "lucide-react";

interface DashboardViewProps {
  stats: {
    totalWarga: number;
    totalKK: number;
    totalIuranBulanIni: number;
    totalKas: number;
    pengaduanAktif: number;
    suratMenungguApproval: number;
  };
  charts: {
    monthlyFinance: Array<{ name: string; pemasukan: number; pengeluaran: number }>;
    iuranBreakdown: Array<{ name: string; value: number }>;
    complaintsBreakdown: Array<{ name: string; value: number }>;
  };
  announcements: any[];
  agendas: any[];
  userRole: string;
  setActiveMenu: (menu: string) => void;
}

export default function DashboardView({
  stats,
  charts,
  announcements,
  agendas,
  userRole,
  setActiveMenu
}: DashboardViewProps) {
  
  // Format numeric currency to Indonesian Rupiah (Rp.)
  const formatIDR = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(val);
  };

  const cashFlows = [
    { type: "masuk", label: "Pemasukan Bulan Ini", val: stats.totalIuranBulanIni + 1000000, desc: "Beserta iuran & hibah" },
    { type: "keluar", label: "Pengeluaran Terakhir", val: 500000, desc: "Pembaruan dekorasi gapura" }
  ];

  // Colors for charts
  const iuranColors: Record<string, string> = {
    "Lunas": "bg-emerald-500 text-emerald-800 border-emerald-200",
    "Verifikasi": "bg-amber-500 text-amber-800 border-amber-200",
    "Belum Bayar": "bg-rose-500 text-rose-800 border-rose-200"
  };

  return (
    <div className="space-y-6">
      
      {/* Banner Sapaan Warga */}
      <div className="rounded-xl bg-linear-to-r from-emerald-800 to-teal-900 text-white p-6 md:p-8 shadow-sm">
        <div className="max-w-2xl">
          <span className="bg-emerald-700/60 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border border-emerald-500/20">
            Administrasi Digital RT 01
          </span>
          <h2 className="text-xl md:text-2xl font-bold font-sans mt-3 tracking-tight">
            Selamat Datang di Portal RT Digital!
          </h2>
          <p className="text-xs text-emerald-100/80 mt-2 leading-relaxed">
            Sistem informasi rukun tetangga untuk mempermudah monitoring kependudukan, iuran, kas, 
            persuratan kelurahan, aduan warga, serta jajak pendapat publik secara transparan, akuntabel, dan digital.
          </p>
        </div>
      </div>

      {/* STATISTIC CARD SETS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        
        {/* Total Warga */}
        <div className="bg-white border border-neutral-100 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-450 font-medium">Total Warga</span>
            <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Users className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-gray-900 font-sans tracking-tight">{stats.totalWarga}</h3>
            <span className="block text-[10px] text-indigo-600 mt-1 font-semibold">Jiwa terdaftar</span>
          </div>
        </div>

        {/* Total KK */}
        <div className="bg-white border border-neutral-100 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-450 font-medium">Kepala Keluarga</span>
            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Home className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-gray-900 font-sans tracking-tight">{stats.totalKK}</h3>
            <span className="block text-[10px] text-emerald-600 mt-1 font-semibold">KK terdata</span>
          </div>
        </div>

        {/* Total Kas */}
        <div className="bg-white border border-neutral-100 rounded-xl p-4 shadow-2xs col-span-1 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-450 font-medium">Kas Saldo RT</span>
            <div className="h-8 w-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <TrendingUp className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-lg font-extrabold text-emerald-800 truncate tracking-tight">{formatIDR(stats.totalKas)}</h3>
            <span className="block text-[10px] text-neutral-400 mt-1 font-semibold">Saldo aman kas</span>
          </div>
        </div>

        {/* Total Iuran Bulan Ini */}
        <div className="bg-white border border-neutral-100 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-450 font-medium">Iuran Lunas Juni</span>
            <div className="h-8 w-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
              <DollarSign className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-md font-bold text-neutral-800 truncate tracking-tight">{formatIDR(stats.totalIuranBulanIni)}</h3>
            <span className="block text-[10px] text-teal-600 mt-1 font-semibold">Terverifikasi</span>
          </div>
        </div>

        {/* Pengaduan Aktif */}
        <div className="bg-white border border-neutral-100 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-450 font-medium">Aduan Aktif</span>
            <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <AlertTriangle className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-gray-900 font-sans tracking-tight">{stats.pengaduanAktif}</h3>
            <span className="block text-[10px] text-amber-600 mt-1 font-semibold">Mencari respon</span>
          </div>
        </div>

        {/* Surat Menunggu */}
        <div className="bg-white border border-neutral-100 rounded-xl p-4 shadow-2xs w-full">
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-450 font-medium">Srt Menunggu</span>
            <div className="h-8 w-8 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center">
              <FileCheck className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-gray-900 font-sans tracking-tight">{stats.suratMenungguApproval}</h3>
            <span className="block text-[10px] text-rose-600 mt-1 font-semibold">Butuh approval</span>
          </div>
        </div>

      </div>

      {/* CHARTS CONTAINER GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Chart 1: Pemasukan vs Pengeluaran Bulanan (Bespoke SVG) */}
        <div className="bg-white border border-neutral-100 rounded-xl p-5 shadow-2xs lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="font-sans font-bold text-gray-950 text-sm">Grafik Arus Kas RT</h4>
              <p className="text-[10px] text-neutral-400">Pemasukan vs Pengeluaran 6 Bulan Terakhir</p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-semibold">
              <div className="flex items-center gap-1.5 text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-emerald-600" /> Pemasukan
              </div>
              <div className="flex items-center gap-1.5 text-rose-600">
                <span className="h-2 w-2 rounded-full bg-rose-500" /> Pengeluaran
              </div>
            </div>
          </div>

          {/* Styled SVG Chart */}
          <div className="h-64 flex items-end justify-between gap-2 px-2 pt-6 relative border-b border-l border-neutral-100">
            {/* Grid helper lines */}
            <div className="absolute left-0 right-0 top-1/4 border-t border-dashed border-neutral-100/60 z-0 pointer-events-none" />
            <div className="absolute left-0 right-0 top-2/4 border-t border-dashed border-neutral-100/60 z-0 pointer-events-none" />
            <div className="absolute left-0 right-0 top-3/4 border-t border-dashed border-neutral-100/60 z-0 pointer-events-none" />

            {charts.monthlyFinance.map((m, idx) => {
              // Convert values to proportional height percentages for beautiful visualization
              const maxVal = 2500000;
              const inPct = Math.min(95, (m.pemasukan / maxVal) * 100);
              const outPct = Math.min(95, (m.pengeluaran / maxVal) * 100);

              return (
                <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group z-10 relative">
                  {/* Values popup on Hover */}
                  <div className="absolute bottom-full mb-2 bg-neutral-900 text-white rounded-lg p-2 text-[9px] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md z-40">
                    <p className="font-bold text-emerald-400">Masuk: {formatIDR(m.pemasukan)}</p>
                    <p className="font-bold text-rose-450">Keluar: {formatIDR(m.pengeluaran)}</p>
                  </div>

                  <div className="w-full flex items-end justify-center gap-1.5 h-full pb-1">
                    {/* Income Bar */}
                    <div 
                      style={{ height: `${inPct}%` }}
                      className="w-4 sm:w-6 bg-emerald-500 hover:bg-emerald-600 rounded-t-xs transition-all duration-300 shadow-2xs"
                    />
                    {/* Expense Bar */}
                    <div 
                      style={{ height: `${outPct}%` }}
                      className="w-4 sm:w-6 bg-rose-500 hover:bg-rose-600 rounded-t-xs transition-all duration-300 shadow-2xs"
                    />
                  </div>

                  <span className="text-[10px] font-bold text-neutral-500 mt-2">{m.name}</span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between text-[9px] text-neutral-400 mt-2">
            <span>*Berdasarkan rekap kas masuk & keluar resmi bendahara RT</span>
            <span>Maksimal Sumbu: Rp. 2.500.000</span>
          </div>
        </div>

        {/* Chart 2: Status Iuran Breakdown & Complaints (Bespoke visual bar widgets) */}
        <div className="bg-white border border-neutral-100 rounded-xl p-5 shadow-2xs">
          <h4 className="font-sans font-bold text-gray-950 text-sm">Monitoring Tagihan Juni</h4>
          <p className="text-[10px] text-neutral-400 mb-4">Berisi summary kelunasan iuran warga</p>

          <div className="space-y-4">
            {charts.iuranBreakdown.map((item, idx) => {
              const totalVal = charts.iuranBreakdown.reduce((acc, curr) => acc + curr.value, 0);
              const percent = totalVal > 0 ? Math.round((item.value / totalVal) * 100) : 0;

              // Color classes
              let barColor = "bg-emerald-600";
              if (item.name === "Verifikasi") barColor = "bg-amber-500";
              if (item.name === "Belum Bayar") barColor = "bg-rose-500";

              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-gray-800">{item.name}</span>
                    <span className="text-neutral-500 font-mono text-[10px]">{item.value} Warga ({percent}%)</span>
                  </div>
                  <div className="h-2 w-full bg-neutral-100 rounded-full overflow-hidden">
                    <div style={{ width: `${percent}%` }} className={`h-full ${barColor} rounded-full`} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-5 border-t border-neutral-50">
            <h4 className="font-sans font-bold text-gray-950 text-sm">Distribusi Isu Aduan</h4>
            <p className="text-[10px] text-neutral-400 mb-3">Rekap aduan yang diajukan</p>
            
            <div className="grid grid-cols-2 gap-2">
              {charts.complaintsBreakdown.map((item, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-neutral-50/50 border border-neutral-100">
                  <span className="text-[10px] text-neutral-500 block">{item.name}</span>
                  <span className="font-bold text-gray-900 text-sm inline-flex items-center mt-1">
                    {item.value} <span className="text-[9px] text-neutral-400 font-normal ml-1">kasus</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* BOTTOM GRID INFORMATION: ANNOUNCEMENTS & EVENTS SCHEDULE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* News Feed - Announcements */}
        <div className="bg-white border border-neutral-100 rounded-xl p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Megaphone className="h-4.5 w-4.5 text-emerald-700" />
              <h4 className="font-sans font-bold text-gray-950 text-sm">Pengumuman Terkini</h4>
            </div>
            <button 
              onClick={() => setActiveMenu("pengumuman")}
              className="text-xs text-emerald-700 font-semibold hover:underline"
            >
              Lihat Semua
            </button>
          </div>

          <div className="space-y-4">
            {announcements.length === 0 ? (
              <p className="text-xs text-neutral-400 text-center py-6">Tidak ada pengumuman bertanggal baru.</p>
            ) : (
              announcements.slice(0, 2).map((pnm, idx) => (
                <div key={pnm.id || idx} className="p-4 rounded-xl bg-neutral-50 border border-neutral-100 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-0.5 text-[9px] font-bold bg-emerald-100 text-emerald-800 rounded">
                        Pemberitahuan
                      </span>
                      <span className="text-[10px] text-neutral-400">
                        {pnm.tanggal_publikasi}
                      </span>
                    </div>
                    <h5 className="font-bold text-xs text-gray-900">{pnm.judul}</h5>
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2 leading-relaxed">
                      {pnm.isi}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Interactive Calendar Schedule */}
        <div className="bg-white border border-neutral-100 rounded-xl p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4.5 w-4.5 text-emerald-700" />
              <h4 className="font-sans font-bold text-gray-950 text-sm">Agenda Kegiatan Terdekat</h4>
            </div>
            <button 
              onClick={() => setActiveMenu("agenda")}
              className="text-xs text-emerald-700 font-semibold hover:underline"
            >
              Lihat Agenda
            </button>
          </div>

          <div className="space-y-3.5">
            {agendas.length === 0 ? (
              <p className="text-xs text-neutral-400 text-center py-6">Tidak ada rencana kegiatan dicanangkan.</p>
            ) : (
              agendas.slice(0, 2).map((ag, idx) => (
                <div key={ag.id || idx} className="flex items-start gap-4 p-3 border-b border-neutral-50 last:border-b-0">
                  <div className="h-12 w-12 rounded-lg bg-emerald-50 text-emerald-800 flex flex-col items-center justify-center border border-emerald-100/50">
                    <span className="text-[10px] uppercase font-extrabold tracking-tight">
                      {new Date(ag.tanggal).toLocaleDateString("id-ID", { month: "short" })}
                    </span>
                    <span className="text-sm font-bold leading-none mt-0.5">
                      {new Date(ag.tanggal).toLocaleDateString("id-ID", { day: "numeric" })}
                    </span>
                  </div>
                  <div>
                    <h5 className="font-sans font-bold text-xs text-gray-900">{ag.nama_kegiatan}</h5>
                    <p className="text-[10px] text-neutral-400 mt-0.5">Pukul {ag.jam} WIB • {ag.lokasi}</p>
                    <p className="text-xs text-neutral-500 mt-1 line-clamp-1">{ag.deskripsi}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
