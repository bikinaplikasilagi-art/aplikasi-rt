import React, { useState } from "react";
import { 
  Plus, Search, Edit2, Trash2, Download, Upload, 
  HelpCircle, Check, AlertCircle, X, CheckSquare, PlusCircle
} from "lucide-react";
import { Warga } from "../types";

interface WargaViewProps {
  wargaList: Warga[];
  onAddWarga: (w: Omit<Warga, "id" | "is_deleted" | "createdAt" | "updatedAt">) => void;
  onUpdateWarga: (id: string, updates: Partial<Warga>) => void;
  onDeleteWarga: (id: string) => void;
  userRole: string;
}

export default function WargaView({
  wargaList,
  onAddWarga,
  onUpdateWarga,
  onDeleteWarga,
  userRole
}: WargaViewProps) {
  
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWarga, setEditingWarga] = useState<Warga | null>(null);
  
  // Spreadsheet CSV import handler
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importCsvInput, setImportCsvInput] = useState("");
  const [importError, setImportError] = useState("");

  // Form states matching model fields
  const [nik, setNik] = useState("");
  const [nomorKk, setNomorKk] = useState("");
  const [namaLengkap, setNamaLengkap] = useState("");
  const [jenisKelamin, setJenisKelamin] = useState<"Laki-laki" | "Perempuan">("Laki-laki");
  const [tempatLahir, setTempatLahir] = useState("");
  const [tanggalLahir, setTanggalLahir] = useState("");
  const [agama, setAgama] = useState("Islam");
  const [statusPernikahan, setStatusPernikahan] = useState<"Belum Kawin" | "Kawin" | "Cerai Hidup" | "Cerai Mati">("Belum Kawin");
  const [pekerjaan, setPekerjaan] = useState("");
  const [nomorHp, setNomorHp] = useState("");
  const [alamat, setAlamat] = useState("");
  const [statusWarga, setStatusWarga] = useState<"Tetap" | "Kontrak" | "Sementara">("Tetap");

  // Filter lists based on search
  const filteredWarga = wargaList.filter(w => {
    const matchesSearch = 
      w.nama_lengkap.toLowerCase().includes(search.toLowerCase()) ||
      w.nik.includes(search) ||
      w.nomor_kk.includes(search) ||
      w.pekerjaan.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = statusFilter === "" || w.status_warga === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const resetForm = () => {
    setNik("");
    setNomorKk("");
    setNamaLengkap("");
    setJenisKelamin("Laki-laki");
    setTempatLahir("");
    setTanggalLahir("");
    setAgama("Islam");
    setStatusPernikahan("Belum Kawin");
    setPekerjaan("");
    setNomorHp("");
    setAlamat("");
    setStatusWarga("Tetap");
    setEditingWarga(null);
  };

  const handleOpenAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (w: Warga) => {
    setEditingWarga(w);
    setNik(w.nik);
    setNomorKk(w.nomor_kk);
    setNamaLengkap(w.nama_lengkap);
    setJenisKelamin(w.jenis_kelamin);
    setTempatLahir(w.tempat_lahir);
    setTanggalLahir(w.tanggal_lahir);
    setAgama(w.agama);
    setStatusPernikahan(w.status_pernikahan);
    setPekerjaan(w.pekerjaan);
    setNomorHp(w.nomor_hp);
    setAlamat(w.alamat);
    setStatusWarga(w.status_warga);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nik || !nomorKk || !namaLengkap) {
      alert("Harap lengkapi NIK, No KK, dan Nama Lengkap");
      return;
    }

    const itemData = {
      nik,
      nomor_kk: nomorKk,
      nama_lengkap: namaLengkap,
      jenis_kelamin: jenisKelamin,
      tempat_lahir: tempatLahir || "Bandung",
      tanggal_lahir: tanggalLahir || "1990-01-01",
      agama,
      status_pernikahan: statusPernikahan,
      pekerjaan: pekerjaan || "Wiraswasta",
      nomor_hp: nomorHp,
      alamat: alamat || "Jl. Mawar No. 12",
      status_warga: statusWarga,
    };

    if (editingWarga) {
      onUpdateWarga(editingWarga.id, itemData);
    } else {
      onAddWarga(itemData);
    }

    setIsModalOpen(false);
    resetForm();
  };

  // CSV Spreadsheet Export Action
  const handleExportCSV = () => {
    const headers = [
      "NIK", "Nomor KK", "Nama Lengkap", "Jenis Kelamin", "Tempat Lahir", 
      "Tanggal Lahir", "Agama", "Status Pernikahan", "Pekerjaan", "Nomor HP", 
      "Alamat", "Status Warga"
    ];
    
    const rows = filteredWarga.map(w => [
      w.nik, w.nomor_kk, w.nama_lengkap, w.jenis_kelamin, w.tempat_lahir,
      w.tanggal_lahir, w.agama, w.status_pernikahan, w.pekerjaan, w.nomor_hp,
      w.alamat.replace(/,/g, " "), w.status_warga
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Data-Warga-RT-Digital-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // CSV Import Logic Simulation
  const handleImportCSV = (e: React.FormEvent) => {
    e.preventDefault();
    setImportError("");
    if (!importCsvInput.trim()) {
      setImportError("Konten CSV tidak boleh kosong.");
      return;
    }

    try {
      const lines = importCsvInput.split("\n");
      let count = 0;
      
      lines.forEach((line, index) => {
        if (index === 0 || !line.trim()) return; // skip header
        const cols = line.split(",");
        if (cols.length < 3) return; // invalid columns

        onAddWarga({
          nik: cols[0]?.trim() || Math.floor(Math.random() * 1e16).toString(),
          nomor_kk: cols[1]?.trim() || "3273012345670001",
          nama_lengkap: cols[2]?.trim() || "Nama Import",
          jenis_kelamin: (cols[3]?.trim() as any) || "Laki-laki",
          tempat_lahir: cols[4]?.trim() || "Bandung",
          tanggal_lahir: cols[5]?.trim() || "1994-06-12",
          agama: cols[6]?.trim() || "Islam",
          status_pernikahan: (cols[7]?.trim() as any) || "Belum Kawin",
          pekerjaan: cols[8]?.trim() || "Swasta",
          nomor_hp: cols[9]?.trim() || "08123...",
          alamat: cols[10]?.trim() || "Jl. Mawar",
          status_warga: (cols[11]?.trim() as any) || "Tetap",
        });
        count++;
      });

      alert(`Berhasil mengimpor batch ${count} warga baru kedalam database!`);
      setIsImportOpen(false);
      setImportCsvInput("");
    } catch (e) {
      setImportError("Format CSV salah. Mohon periksa panduan kolom.");
    }
  };

  const isSecretaryOrRT = userRole === "Ketua RT" || userRole === "Sekretaris";

  return (
    <div className="space-y-6">
      
      {/* Search and Action Bar */}
      <div className="bg-white border border-neutral-100 rounded-xl p-4 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-450" />
          <input
            id="warga-search-input"
            type="text"
            placeholder="Cari NIK, KK, atau Nama Lengkap..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-55"
          />
        </div>

        {/* Filters and Excel Controls */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
          
          {/* Status Filter */}
          <select
            id="warga-filter-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs border border-neutral-200 rounded-lg px-3 py-2 bg-white focus:outline-hidden text-neutral-600 font-semibold"
          >
            <option value="">Semua Status Warga</option>
            <option value="Tetap">Warga Tetap</option>
            <option value="Kontrak">Kontrak</option>
            <option value="Sementara">Sementara</option>
          </select>

          {/* Export to Excel */}
          <button
            id="export-csv-btn"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-emerald-250 bg-emerald-50 text-emerald-800 rounded-lg text-xs font-bold hover:bg-emerald-100 transition-colors"
          >
            <Download className="h-4 w-4" /> Export Excel
          </button>

          {/* Import Excel */}
          {isSecretaryOrRT && (
            <button
              id="import-csv-trigger"
              onClick={() => setIsImportOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-neutral-250 bg-neutral-50 text-neutral-800 rounded-lg text-xs font-bold hover:bg-neutral-100 transition-colors"
            >
              <Upload className="h-4 w-4" /> Import Excel
            </button>
          )}

          {/* Add Warga */}
          {isSecretaryOrRT && (
            <button
              id="add-warga-btn"
              onClick={handleOpenAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 hover:shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Tambah Warga
            </button>
          )}

        </div>
      </div>

      {/* CITIZENS DATA TABLE */}
      <div className="bg-white border border-neutral-100 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50/75 border-b border-neutral-150 text-[10px] uppercase font-bold tracking-wider text-neutral-500">
                <th className="px-5 py-3">Nama Lengkap & NIK</th>
                <th className="px-5 py-3">No. KK</th>
                <th className="px-5 py-3">Kontak / HP</th>
                <th className="px-5 py-3">Jenis Kelamin</th>
                <th className="px-5 py-3">Pekerjaan</th>
                <th className="px-5 py-3">Status Tinggal</th>
                {isSecretaryOrRT && <th className="px-5 py-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs text-gray-700">
              {filteredWarga.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-neutral-400">
                    Tidak ada data warga ditemukan.
                  </td>
                </tr>
              ) : (
                filteredWarga.map((w) => (
                  <tr key={w.id} className="hover:bg-neutral-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div>
                        <p className="font-bold text-gray-950 font-sans">{w.nama_lengkap}</p>
                        <p className="text-[10px] text-neutral-450 font-semibold font-mono tracking-wider mt-0.5">{w.nik}</p>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono font-semibold text-neutral-600">{w.nomor_kk}</td>
                    <td className="px-5 py-4 text-neutral-550">{w.nomor_hp || "-"}</td>
                    <td className="px-5 py-4">{w.jenis_kelamin}</td>
                    <td className="px-5 py-4 text-neutral-500">{w.pekerjaan}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide
                        ${w.status_warga === "Tetap" ? "bg-emerald-55 text-emerald-800" : ""}
                        ${w.status_warga === "Kontrak" ? "bg-amber-100/60 text-amber-800" : ""}
                        ${w.status_warga === "Sementara" ? "bg-blue-100 text-blue-800" : ""}`}
                      >
                        {w.status_warga}
                      </span>
                    </td>
                    {isSecretaryOrRT && (
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex gap-1.5 justify-end">
                          <button
                            title="Edit data warga"
                            onClick={() => handleOpenEditModal(w)}
                            className="p-1 px-2 border border-neutral-200 text-neutral-550 hover:text-emerald-700 hover:border-emerald-200 hover:bg-emerald-50 rounded-md transition-all sm:text-[11px]"
                          >
                            <Edit2 className="h-3 w-3 inline mr-1" /> Edit
                          </button>
                          <button
                            title="Hapus data warga (Soft Delete)"
                            onClick={() => {
                              if (confirm(`Apakah anda yakin menghapus data warga ${w.nama_lengkap}?`)) {
                                onDeleteWarga(w.id);
                              }
                            }}
                            className="p-1 px-2 border border-rose-100 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-md transition-all sm:text-[11px]"
                          >
                            <Trash2 className="h-3 w-3 inline mr-1" /> Hapus
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="bg-neutral-50 p-4 border-t border-neutral-100 text-[10px] text-neutral-450 font-bold flex justify-between items-center">
          <span>Menampilkan {filteredWarga.length} warga dari total {wargaList.length} warga active</span>
          <span>RT 01 / RW 03</span>
        </div>
      </div>

      {/* EXCEL IMPORT SIMULATOR MODAL */}
      {isImportOpen && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-neutral-100 max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-150 bg-neutral-50 flex justify-between items-center">
              <span className="font-bold text-sm text-gray-950 font-sans">Import Data Warga dari Excel (CSV)</span>
              <button onClick={() => setIsImportOpen(false)} className="text-neutral-450 hover:text-gray-950">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleImportCSV} className="p-6 space-y-4">
              <p className="text-xs text-neutral-500 leading-normal">
                Paste baris cell Excel atau CSV anda di bawah ini. Pastikan urutan koma kolom adalah: <br />
                <code className="bg-neutral-100 p-1 rounded font-bold text-rose-700 mt-1 block">
                  NIK, NomorKK, NamaLengkap, JenisKelamin, TempatLahir, TanggalLahir, Agama, StatusPernikahan, Pekerjaan, NomorHP, Alamat, StatusWarga
                </code>
              </p>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Isi Sinyal Spreadsheet (CSV)
                </label>
                <textarea
                  value={importCsvInput}
                  onChange={(e) => setImportCsvInput(e.target.value)}
                  placeholder="Contoh:&#13;327311223344002,3273012345670001,Joni Iskandar,Laki-laki,Bandung,1990-04-12,Islam,Kawin,Karyawan,081223344,Jl Mawar No 12,Tetap"
                  rows={6}
                  className="w-full border border-neutral-200 rounded-lg p-3 text-xs font-mono focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-55"
                />
              </div>

              {importError && (
                <p className="text-xs text-rose-600 flex items-center gap-1.5 font-bold">
                  <AlertCircle className="h-4 w-4" /> {importError}
                </p>
              )}

              <div className="flex justify-end gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setIsImportOpen(false)}
                  className="px-4 py-2 border border-neutral-200 text-neutral-600 rounded-lg text-xs font-bold hover:bg-neutral-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 shadow-sm"
                >
                  Proses Import
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE / EDIT CITIZEN FORM MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-neutral-100 max-w-2xl w-full my-8">
            <div className="px-6 py-4 border-b border-neutral-150 bg-neutral-50 flex justify-between items-center sticky top-0 rounded-t-xl z-10">
              <span className="font-bold text-sm text-gray-900 font-sans">
                {editingWarga ? `Edit Data: ${editingWarga.nama_lengkap}` : "Tambah Warga Baru"}
              </span>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-450 hover:text-gray-900">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* NIK */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  NIK (KTP) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={16}
                  value={nik}
                  onChange={(e) => setNik(e.target.value)}
                  placeholder="Harus 16 digit angka"
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-55"
                />
              </div>

              {/* No. KK */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Nomor KK <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={16}
                  value={nomorKk}
                  onChange={(e) => setNomorKk(e.target.value)}
                  placeholder="Sesuai Kartu Keluarga Utama"
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-55"
                />
              </div>

              {/* Nama Lengkap */}
              <div className="md:col-span-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Nama Lengkap <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={namaLengkap}
                  onChange={(e) => setNamaLengkap(e.target.value)}
                  placeholder="Gunakan huruf kapital"
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-55"
                />
              </div>

              {/* Jenis Kelamin */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Jenis Kelamin
                </label>
                <select
                  value={jenisKelamin}
                  onChange={(e) => setJenisKelamin(e.target.value as any)}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-55"
                >
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </div>

              {/* Tempat Lahir */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Tempat Lahir
                </label>
                <input
                  type="text"
                  value={tempatLahir}
                  onChange={(e) => setTempatLahir(e.target.value)}
                  placeholder="Kota kelahiran"
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-55"
                />
              </div>

              {/* Tanggal Lahir */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Tanggal Lahir
                </label>
                <input
                  type="date"
                  value={tanggalLahir}
                  onChange={(e) => setTanggalLahir(e.target.value)}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-55"
                />
              </div>

              {/* Agama */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Agama
                </label>
                <select
                  value={agama}
                  onChange={(e) => setAgama(e.target.value)}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-hidden"
                >
                  <option value="Islam">Islam</option>
                  <option value="Kristen Protestan">Kristen Protestan</option>
                  <option value="Katolik">Katolik</option>
                  <option value="Hindu">Hindu</option>
                  <option value="Buddha">Buddha</option>
                  <option value="Konghucu">Konghucu</option>
                </select>
              </div>

              {/* Status Pernikahan */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Status Pernikahan
                </label>
                <select
                  value={statusPernikahan}
                  onChange={(e) => setStatusPernikahan(e.target.value as any)}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-hidden"
                >
                  <option value="Belum Kawin">Belum Kawin</option>
                  <option value="Kawin">Kawin</option>
                  <option value="Cerai Hidup">Cerai Hidup</option>
                  <option value="Cerai Mati">Cerai Mati</option>
                </select>
              </div>

              {/* Pekerjaan */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Pekerjaan
                </label>
                <input
                  type="text"
                  value={pekerjaan}
                  onChange={(e) => setPekerjaan(e.target.value)}
                  placeholder="Mis: Karyawan Swasta"
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-55"
                />
              </div>

              {/* Nomor Handphone */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Nomor HP (WhatsApp)
                </label>
                <input
                  type="tel"
                  value={nomorHp}
                  onChange={(e) => setNomorHp(e.target.value)}
                  placeholder="e.g. 0812xxxxxxxx"
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-55"
                />
              </div>

              {/* Status Tinggal */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Status Warga Tinggal
                </label>
                <select
                  value={statusWarga}
                  onChange={(e) => setStatusWarga(e.target.value as any)}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-hidden"
                >
                  <option value="Tetap">Tetap</option>
                  <option value="Kontrak">Kontrak</option>
                  <option value="Sementara">Sementara</option>
                </select>
              </div>

              {/* Alamat Singkat */}
              <div className="md:col-span-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Alamat Rumah Komplek
                </label>
                <input
                  type="text"
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  placeholder="Misal: Jl. Mawar No. 12"
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-55"
                />
              </div>

              <div className="md:col-span-2 flex justify-end gap-2.5 pt-4 border-t border-neutral-100 mt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-neutral-200 text-neutral-600 rounded-lg text-xs font-bold hover:bg-neutral-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 hover:shadow-sm cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
