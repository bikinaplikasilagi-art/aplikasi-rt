import React, { useState } from "react";
import { 
  Home, Search, Plus, Edit2, Trash2, X, Users, Compass, ChevronDown, ChevronUp 
} from "lucide-react";
import { Keluarga, Warga } from "../types";

interface KeluargaViewProps {
  keluargaList: Keluarga[];
  wargaList: Warga[];
  onAddKeluarga: (k: Omit<Keluarga, "id" | "is_deleted" | "createdAt" | "updatedAt">) => void;
  onUpdateKeluarga: (id: string, updates: Partial<Keluarga>) => void;
  onDeleteKeluarga: (id: string) => void;
  userRole: string;
}

export default function KeluargaView({
  keluargaList,
  wargaList,
  onAddKeluarga,
  onUpdateKeluarga,
  onDeleteKeluarga,
  userRole
}: KeluargaViewProps) {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingK, setEditingK] = useState<Keluarga | null>(null);
  const [expandedKk, setExpandedKk] = useState<string | null>(null); // For inspecting members

  // Form fields
  const [nomorKk, setNomorKk] = useState("");
  const [kepalaKeluarga, setKepalaKeluarga] = useState("");
  const [alamat, setAlamat] = useState("");
  const [statusRumah, setStatusRumah] = useState<"Milik Sendiri" | "Sewa" | "Numpang">("Milik Sendiri");
  const [kepemilikanRumah, setKepemilikanRumah] = useState<"Pribadi" | "Kontrak/Sewa" | "Dinas">("Pribadi");

  const filteredKK = keluargaList.filter(k => 
    k.nomor_kk.includes(search) ||
    k.kepala_keluarga.toLowerCase().includes(search.toLowerCase()) ||
    k.alamat.toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setNomorKk("");
    setKepalaKeluarga("");
    setAlamat("");
    setStatusRumah("Milik Sendiri");
    setKepemilikanRumah("Pribadi");
    setEditingK(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (k: Keluarga) => {
    setEditingK(k);
    setNomorKk(k.nomor_kk);
    setKepalaKeluarga(k.kepala_keluarga);
    setAlamat(k.alamat);
    setStatusRumah(k.status_rumah);
    setKepemilikanRumah(k.kepemilikan_rumah);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomorKk || !kepalaKeluarga) {
      alert("Kolom No KK dan Kepala Keluarga wajib diisi!");
      return;
    }

    const data = {
      nomor_kk: nomorKk,
      kepala_keluarga: kepalaKeluarga,
      alamat: alamat || "Jl. Mawar No. 12",
      jumlah_anggota: editingK ? editingK.jumlah_anggota : 0,
      status_rumah: statusRumah,
      kepemilikan_rumah: kepemilikanRumah
    };

    if (editingK) {
      onUpdateKeluarga(editingK.id, data);
    } else {
      onAddKeluarga(data);
    }

    setIsModalOpen(false);
    resetForm();
  };

  const isSecretaryOrRT = userRole === "Ketua RT" || userRole === "Sekretaris";

  return (
    <div className="space-y-6">
      
      {/* Filters and Actions */}
      <div className="bg-white border border-neutral-100 rounded-xl p-4 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-450" />
          <input
            id="kk-search-input"
            type="text"
            placeholder="Cari No. KK, Nama Kepala Keluarga..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-55"
          />
        </div>

        {isSecretaryOrRT && (
          <button
            id="add-kk-btn"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 transition-colors shadow-2xs cursor-pointer w-full md:w-auto justify-center"
          >
            <Plus className="h-4 w-4" /> Registrasi KK Baru
          </button>
        )}
      </div>

      {/* MASTER DECK FOR KK TILES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredKK.length === 0 ? (
          <div className="col-span-full bg-white p-12 text-center text-neutral-450 border border-neutral-100 rounded-xl">
            Tidak ada arsip Kartu Keluarga terdeteksi.
          </div>
        ) : (
          filteredKK.map((kk) => {
            const isExpanded = expandedKk === kk.id;
            // Filter live citizens under this KK
            const familyMembers = wargaList.filter(w => w.nomor_kk === kk.nomor_kk);

            return (
              <div 
                key={kk.id} 
                className="bg-white border border-neutral-100 rounded-xl overflow-hidden shadow-2xs transition-all hover:border-emerald-150"
              >
                {/* KK Header Panel */}
                <div className="p-5 border-b border-neutral-50 bg-neutral-50/20">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-extrabold text-emerald-800 tracking-wider">
                        KARTU KELUARGA
                      </span>
                      <h3 className="font-mono font-bold text-gray-950 text-base leading-tight mt-1">
                        {kk.nomor_kk}
                      </h3>
                    </div>
                    
                    {/* Access Action Badges */}
                    {isSecretaryOrRT && (
                      <div className="flex items-center gap-1">
                        <button
                          title="Ubah info KK"
                          onClick={() => handleOpenEdit(kk)}
                          className="p-1 text-neutral-450 hover:text-emerald-700 hover:bg-emerald-50 rounded"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          title="Hapus KK (Soft Delete)"
                          onClick={() => {
                            if (confirm(`Hapus Kartu Keluarga kepala ${kk.kepala_keluarga}?`)) {
                              onDeleteKeluarga(kk.id);
                            }
                          }}
                          className="p-1 text-neutral-450 hover:text-rose-600 hover:bg-rose-50 rounded"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Core Details */}
                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-[10px] text-neutral-400 font-bold uppercase">Kepala Keluarga</p>
                      <p className="font-semibold text-gray-900 mt-0.5">{kk.kepala_keluarga}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-neutral-400 font-bold uppercase">Status Rumah / Kepemilikan</p>
                      <p className="font-semibold text-gray-800 mt-0.5">{kk.status_rumah} ({kk.kepemilikan_rumah})</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-[10px] text-neutral-400 font-bold uppercase">Alamat Tinggal</p>
                      <p className="text-neutral-600 mt-0.5">{kk.alamat}</p>
                    </div>
                  </div>
                </div>

                {/* Dropdown members inspection trigger */}
                <div className="px-5 py-2.5 bg-neutral-50/50 border-t border-neutral-100 flex justify-between items-center text-xs">
                  <span className="font-medium text-neutral-500 inline-flex items-center gap-1">
                    <Users className="h-4 w-4" /> {familyMembers.length} Anggota Terdata
                  </span>
                  
                  <button
                    onClick={() => setExpandedKk(isExpanded ? null : kk.id)}
                    className="text-[11px] font-bold text-emerald-750 hover:text-emerald-900 inline-flex items-center gap-1"
                  >
                    {isExpanded ? (
                      <>Sembunyikan Anggota <ChevronUp className="h-3.5 w-3.5" /></>
                    ) : (
                      <>Tampilkan Anggota <ChevronDown className="h-3.5 w-3.5" /></>
                    )}
                  </button>
                </div>

                {/* Expansible Citizens Nested List */}
                {isExpanded && (
                  <div className="px-5 py-3.5 bg-white border-t border-neutral-100 space-y-2.5 divide-y divide-neutral-50 max-h-56 overflow-y-auto">
                    {familyMembers.length === 0 ? (
                      <p className="text-[11px] text-neutral-400 italic py-2 text-center">
                        Belum ada data warga terdaftar pada KK ini. Hubungkan melalui modul Data Warga.
                      </p>
                    ) : (
                      familyMembers.map((m, mIdx) => (
                        <div key={m.id} className="pt-2 first:pt-0 flex items-center justify-between text-xs">
                          <div>
                            <p className="font-semibold text-gray-950 font-sans">{m.nama_lengkap}</p>
                            <span className="text-[9px] text-neutral-400 font-mono tracking-wide">{m.nik}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded-full font-medium">
                              {m.pekerjaan}
                            </span>
                            <span className="block text-[8px] text-neutral-400 mt-0.5">{m.jenis_kelamin}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ADD / EDIT KK MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-neutral-100 max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-150 bg-neutral-50 flex justify-between items-center">
              <span className="font-bold text-sm text-gray-950 font-sans">
                {editingK ? "Edit Data Kartu Keluarga" : "Registrasi KK Tinggal Baru"}
              </span>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-450 hover:text-gray-950">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              
              {/* No. KK */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Nomor KK (16 digit) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={16}
                  value={nomorKk}
                  onChange={(e) => setNomorKk(e.target.value)}
                  placeholder="3273xxxxxxxxxxxx"
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-55"
                />
              </div>

              {/* Kepala Keluarga */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Nama Kepala Keluarga <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={kepalaKeluarga}
                  onChange={(e) => setKepalaKeluarga(e.target.value)}
                  placeholder="Gunakan Nama Lengkap Kepala Rumah Tangga"
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs"
                />
              </div>

              {/* Alamat */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Alamat RT
                </label>
                <input
                  type="text"
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  placeholder="e.g. Jl. Mawar No. 12"
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs"
                />
              </div>

              {/* Grid dropdowns */}
              <div className="grid grid-cols-2 gap-3">
                
                {/* Status Rumah */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                    Status Tinggal Rumah
                  </label>
                  <select
                    value={statusRumah}
                    onChange={(e) => setStatusRumah(e.target.value as any)}
                    className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-hidden"
                  >
                    <option value="Milik Sendiri">Milik Sendiri</option>
                    <option value="Sewa">Sewa / Kontrak</option>
                    <option value="Numpang">Numpang</option>
                  </select>
                </div>

                {/* Kepemilikan Rumah */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                    Kepemilikan Rumah
                  </label>
                  <select
                    value={kepemilikanRumah}
                    onChange={(e) => setKepemilikanRumah(e.target.value as any)}
                    className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-hidden"
                  >
                    <option value="Pribadi">Pribadi</option>
                    <option value="Kontrak/Sewa">Kontrak / Sewa</option>
                    <option value="Dinas">Dinas</option>
                  </select>
                </div>

              </div>

              {/* Form buttons */}
              <div className="flex justify-end gap-2.5 pt-4 border-t border-neutral-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-neutral-200 text-neutral-600 rounded-lg text-xs font-bold hover:bg-neutral-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 shadow-sm cursor-pointer"
                >
                  Simpan KK
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
