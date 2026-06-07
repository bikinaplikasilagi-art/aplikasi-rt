import React, { useState } from "react";
import { 
  TrendingUp, ArrowUpRight, ArrowDownRight, Plus, Search, 
  Trash2, X, Download, FileText, CheckCircle, Edit2, LayoutGrid, Calendar 
} from "lucide-react";
import { KasMasuk, KasKeluar } from "../types";

interface KasViewProps {
  kasMasuk: KasMasuk[];
  kasKeluar: KasKeluar[];
  onAddKasMasuk: (km: Omit<KasMasuk, "id" | "is_deleted" | "createdAt">) => void;
  onAddKasKeluar: (kk: Omit<KasKeluar, "id" | "is_deleted" | "createdAt">) => void;
  onDeleteKasMasuk: (id: string) => void;
  onDeleteKasKeluar: (id: string) => void;
  userRole: string;
}

export default function KasView({
  kasMasuk,
  kasKeluar,
  onAddKasMasuk,
  onAddKasKeluar,
  onDeleteKasMasuk,
  onDeleteKasKeluar,
  userRole
}: KasViewProps) {
  
  const [activePane, setActivePane] = useState<"all" | "in" | "out">("all");
  const [isTxOpen, setIsTxOpen] = useState(false);
  const [txType, setTxType] = useState<"masuk" | "keluar">("masuk");

  // Form states
  const [sumber, setSumber] = useState<"Iuran" | "Donasi" | "Bantuan" | "Lain-lain">("Iuran");
  const [peruntukan, setPeruntukan] = useState<"Kebersihan" | "Keamanan" | "Perbaikan" | "Kegiatan" | "Sosial" | "Lain-lain">("Kebersihan");
  const [nominal, setNominal] = useState(100000);
  const [keterangan, setKeterangan] = useState("");
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));

  // Search Filter
  const [search, setSearch] = useState("");

  const isTreasurerOrRT = userRole === "Ketua RT" || userRole === "Bendahara";

  // Financial Calculations
  const totalIn = kasMasuk.reduce((sum, item) => sum + item.nominal, 0);
  const totalOut = kasKeluar.reduce((sum, item) => sum + item.nominal, 0);
  const balance = totalIn - totalOut;

  // Unify income & expenses into one logical list for unified journal tracking
  const unifiedJournal = [
    ...kasMasuk.map(km => ({
      id: km.id,
      category: "In",
      type: km.sumber,
      nominal: km.nominal,
      tanggal: km.tanggal,
      keterangan: km.keterangan,
      is_deleted: false,
    })),
    ...kasKeluar.map(kk => ({
      id: kk.id,
      category: "Out",
      type: kk.peruntukan,
      nominal: kk.nominal,
      tanggal: kk.tanggal,
      keterangan: kk.keterangan,
      is_deleted: false,
    }))
  ].sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime());

  // Filter list by Tab Pane and Search Keyword
  const filteredJournal = unifiedJournal.filter(item => {
    const matchesTab = 
      activePane === "all" || 
      (activePane === "in" && item.category === "In") || 
      (activePane === "out" && item.category === "Out");

    const matchesSearch = 
      item.keterangan.toLowerCase().includes(search.toLowerCase()) ||
      item.type.toLowerCase().includes(search.toLowerCase()) ||
      item.nominal.toString().includes(search);

    return matchesTab && matchesSearch;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nominal <= 0) {
      alert("Nominal transaksi tidak boleh minus atau 0!");
      return;
    }

    if (txType === "masuk") {
      onAddKasMasuk({
        sumber,
        nominal,
        tanggal,
        keterangan,
      });
    } else {
      onAddKasKeluar({
        peruntukan,
        nominal,
        tanggal,
        keterangan,
      });
    }

    setIsTxOpen(false);
    setKeterangan("");
    setNominal(50000);
  };

  const handleDeleteItem = (id: string, category: string) => {
    if (confirm("Hapus catatan transaksi ini dari pembukuan Kas?")) {
      if (category === "In") {
        onDeleteKasMasuk(id);
      } else {
        onDeleteKasKeluar(id);
      }
    }
  };

  // spreadsheet creation (EXPORT EXCEL)
  const handleExportExcel = () => {
    const headers = ["Tanggal", "Kategori Aliran", "Jenis Transaksi", "Keterangan", "Nominal (IDR)"];
    const rows = filteredJournal.map(item => [
      item.tanggal,
      item.category === "In" ? "Uang Masuk" : "Uang Keluar",
      item.type,
      item.keterangan.replace(/,/g, " "),
      item.nominal
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Arus_Kas_RT_Digital-${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // printable Summary creation (EXPORT PDF)
  const handleExportPDF = () => {
    let reportText = `
========================================
       REKAPITULASI LAPORAN KAS RT 
         RT 01 / RW 03 KEL. TAMANSARI
========================================
Tanggal Cetak: ${new Date().toLocaleDateString("id-ID")}
Petugas Cetak: Bendahara RT

RINGKASAN SALDO:
----------------------------------------
TOTAL PEMASUKAN  : Rp. ${totalIn.toLocaleString("id-ID")}
TOTAL PENGELUARAN : Rp. ${totalOut.toLocaleString("id-ID")}
SALDO KAS SAAT INI: Rp. ${balance.toLocaleString("id-ID")}
----------------------------------------

DAFTAR JURNAL MUTASI KAS:
Tanggal      | Aliran | Kategori     | Keterangan                      | Nominal
--------------------------------------------------------------------------------
    `;

    filteredJournal.forEach(item => {
      const dateCol = item.tanggal.padEnd(12);
      const flowCol = (item.category === "In" ? "MASUK" : "KELUAR").padEnd(8);
      const catCol = item.type.padEnd(12);
      const descCol = item.keterangan.slice(0, 30).padEnd(32);
      const valCol = `Rp. ${item.nominal.toLocaleString("id-ID")}`;
      reportText += `${dateCol} | ${flowCol} | ${catCol} | ${descCol} | ${valCol}\n`;
    });

    reportText += `\n--------------------------------------------------------------------------------
Cetak dari RT Digital Platform @ 2026. Berkas sah berlogo pimpinan RT.
    `;

    const blob = new Blob([reportText], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Laporan-Kas-RT01-${new Date().toISOString().slice(0,10)}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">

      {/* THREE HEADER METRIC BULK */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Total Incomings */}
        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800">Total Kas Masuk</span>
            <div className="h-7 w-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>
          <h3 className="text-2xl font-bold font-sans text-emerald-950 mt-3">
            Rp. {totalIn.toLocaleString("id-ID")}
          </h3>
          <span className="text-[10px] text-emerald-650 font-bold block mt-1">Sertifikasi Iuran & Donasi</span>
        </div>

        {/* Total Outgoings */}
        <div className="bg-rose-50 border border-rose-100 rounded-xl p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-800">Total Kas Keluar</span>
            <div className="h-7 w-7 rounded-full bg-rose-100 text-rose-800 flex items-center justify-center">
              <ArrowDownRight className="h-4 w-4" />
            </div>
          </div>
          <h3 className="text-2xl font-bold font-sans text-rose-950 mt-3">
            Rp. {totalOut.toLocaleString("id-ID")}
          </h3>
          <span className="text-[10px] text-rose-650 font-bold block mt-1">Pemeliharaan & Kegiatan</span>
        </div>

        {/* Real Balance Remaining */}
        <div className="bg-white border border-neutral-100 rounded-xl p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-500">Saldo Akhir Bersih</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <h3 className="text-2xl font-bold font-sans text-gray-900 mt-3">
            Rp. {balance.toLocaleString("id-ID")}
          </h3>
          <span className="text-[10px] text-emerald-600 font-bold block mt-1">Survei finansial aman</span>
        </div>

      </div>

      {/* CONTROLS ACTIONS BAR */}
      <div className="bg-white border border-neutral-100 rounded-xl p-4 shadow-2xs flex flex-col lg:flex-row items-center justify-between gap-4">
        
        {/* Toggle Categories Tabs */}
        <div className="flex bg-neutral-100 p-1 rounded-lg w-full lg:w-auto">
          {(["all", "in", "out"] as const).map(pane => (
            <button
              key={pane}
              onClick={() => setActivePane(pane)}
              className={`flex-1 lg:flex-initial px-4 py-1.5 rounded-md text-xs font-bold transition-all
                ${activePane === pane 
                  ? "bg-white text-emerald-800 shadow-2xs" 
                  : "text-neutral-500 hover:text-gray-900"}`}
            >
              {pane === "all" && "Semua Transaksi"}
              {pane === "in" && "Kas Masuk"}
              {pane === "out" && "Kas Keluar"}
            </button>
          ))}
        </div>

        {/* Input Search Keyword */}
        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Cari deskripsi transaksi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-hidden focus:border-emerald-600"
          />
        </div>

        {/* Report Download Operations */}
        <div className="flex items-center gap-2.5 w-full lg:w-auto justify-end">
          
          <button
            id="kas-export-excel-btn"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-emerald-250 bg-emerald-50 text-emerald-800 rounded-lg text-xs font-bold hover:bg-emerald-100"
          >
            <Download className="h-4 w-4" /> Excel Ledger
          </button>

          <button
            id="kas-export-pdf-btn"
            onClick={handleExportPDF}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-blue-250 bg-blue-50 text-blue-800 rounded-lg text-xs font-bold hover:bg-blue-100"
          >
            <FileText className="h-4 w-4" /> Print PDF Summary
          </button>

          {isTreasurerOrRT && (
            <button
              id="add-kas-tx-btn"
              onClick={() => {
                setTxType("masuk");
                setIsTxOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Catat Kas Buku
            </button>
          )}

        </div>
      </div>

      {/* FINANCE JOURNAL JOURNAL RECORD */}
      <div className="bg-white border border-neutral-100 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50/75 border-b border-neutral-150 text-[10px] uppercase font-bold tracking-wider text-neutral-500">
                <th className="px-5 py-3">Tanggal</th>
                <th className="px-5 py-3">Kategori Aliran</th>
                <th className="px-5 py-3">Sumber / Peruntukan</th>
                <th className="px-5 py-3">Deskripsi Transaksi</th>
                <th className="px-5 py-3">Nominal (IDR)</th>
                {isTreasurerOrRT && <th className="px-5 py-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs text-gray-700">
              {filteredJournal.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-neutral-400">
                    Belum ada rekaman mutasi kas dalam kriteria ini.
                  </td>
                </tr>
              ) : (
                filteredJournal.map((item) => (
                  <tr key={item.id} className="hover:bg-neutral-50/50 transition-colors">
                    <td className="px-5 py-4 text-neutral-550 font-medium font-mono">{item.tanggal}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide
                        ${item.category === "In" ? "bg-emerald-55 text-emerald-800" : "bg-rose-50 text-rose-800 border border-rose-150"}`}
                      >
                        {item.category === "In" ? "Uang Masuk" : "Uang Keluar"}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-bold text-neutral-850">{item.type}</td>
                    <td className="px-5 py-4 text-neutral-600 font-medium max-w-sm truncate">{item.keterangan}</td>
                    <td className={`px-5 py-4 font-mono font-bold text-sm
                      ${item.category === "In" ? "text-emerald-700" : "text-rose-650"}`}
                    >
                      {item.category === "In" ? "+" : "-"} Rp. {item.nominal.toLocaleString("id-ID")}
                    </td>
                    {isTreasurerOrRT && (
                      <td className="px-5 py-4 text-right">
                        <button
                          id={`del-kas-item-${item.id}`}
                          onClick={() => handleDeleteItem(item.id, item.category)}
                          className="p-1 px-2 border border-rose-100 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded"
                        >
                          <Trash2 className="h-3 w-3 inline" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD ACCOUNTING TRANSACTION MODAL */}
      {isTxOpen && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-neutral-100 max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-150 bg-neutral-50 flex justify-between items-center">
              <span className="font-bold text-sm text-gray-950 font-sans">Pencatatan Buku Kas Baru</span>
              <button onClick={() => setIsTxOpen(false)} className="text-neutral-450 hover:text-gray-950">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              
              {/* Type selector */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Klasifikasi Aliran Dana
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTxType("masuk")}
                    className={`px-4 py-2 rounded-lg text-xs font-bold border transition-colors
                      ${txType === "masuk" 
                        ? "bg-emerald-50 text-emerald-800 border-emerald-350" 
                        : "border-neutral-200 text-neutral-500 hover:bg-neutral-50"}`}
                  >
                    Uang Masuk (Debet)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTxType("keluar")}
                    className={`px-4 py-2 rounded-lg text-xs font-bold border transition-colors
                      ${txType === "keluar" 
                        ? "bg-rose-50 text-rose-800 border-rose-350" 
                        : "border-neutral-200 text-neutral-500 hover:bg-neutral-50"}`}
                  >
                    Uang Keluar (Kredit)
                  </button>
                </div>
              </div>

              {/* Specific Source / Allocations */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Kategori Transaksi
                </label>
                {txType === "masuk" ? (
                  <select
                    value={sumber}
                    onChange={(e) => setSumber(e.target.value as any)}
                    className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-hidden"
                  >
                    <option value="Iuran">Iuran Bulanan</option>
                    <option value="Donasi">Donasi Swadaya Warga</option>
                    <option value="Bantuan">Bantuan Kelurahan/Bansos</option>
                    <option value="Lain-lain">Lain-lain</option>
                  </select>
                ) : (
                  <select
                    value={peruntukan}
                    onChange={(e) => setPeruntukan(e.target.value as any)}
                    className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-hidden"
                  >
                    <option value="Kebersihan">Operasional Sampah/Kebersihan</option>
                    <option value="Keamanan">Upah/Alat Pos Satpam</option>
                    <option value="Perbaikan">Perbaikan Jalan/Infrastruktur</option>
                    <option value="Kegiatan">Acara Gotong Royong/Agustusan</option>
                    <option value="Sosial">Bantuan Warga Melayat/Sakit</option>
                    <option value="Lain-lain">Lain-lain</option>
                  </select>
                )}
              </div>

              {/* Tanggal */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Tanggal Transaksi
                </label>
                <input
                  type="date"
                  required
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs"
                />
              </div>

              {/* Nominal */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Nominal Transaksi (IDR)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs font-bold text-neutral-500">Rp.</span>
                  <input
                    type="number"
                    required
                    value={nominal}
                    onChange={(e) => setNominal(Number(e.target.value))}
                    className="w-full pl-10 pr-3 py-2 border border-neutral-200 rounded-lg text-xs font-mono font-bold"
                  />
                </div>
              </div>

              {/* Keterangan */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Keterangan Jurnal
                </label>
                <input
                  type="text"
                  required
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  placeholder="Mis: Biaya pembelian cat merah putih pagar gapura"
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-neutral-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsTxOpen(false)}
                  className="px-4 py-2 border border-neutral-200 text-neutral-600 rounded-lg text-xs font-bold hover:bg-neutral-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 shadow-sm cursor-pointer"
                >
                  Simpan Transaksi
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
