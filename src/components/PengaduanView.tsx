import React, { useState } from "react";
import { 
  HelpCircle, MessageSquare, Plus, Trash2, X, Check, 
  Settings, Clock, Sparkles, MessageCircle, RefreshCcw 
} from "lucide-react";
import { Pengaduan } from "../types";

interface PengaduanViewProps {
  pengaduanList: Pengaduan[];
  onAddPengaduan: (p: Omit<Pengaduan, "id" | "is_deleted" | "createdAt" | "updatedAt">) => void;
  onUpdatePengaduan: (id: string, updates: Partial<Pengaduan>) => void;
  onDeletePengaduan: (id: string) => void;
  userRole: string;
  username: string;
}

export default function PengaduanView({
  pengaduanList,
  onAddPengaduan,
  onUpdatePengaduan,
  onDeletePengaduan,
  userRole,
  username
}: PengaduanViewProps) {
  
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const [commentingP, setCommentingP] = useState<Pengaduan | null>(null);

  // Form states
  const [judul, setJudul] = useState("");
  const [kategori, setKategori] = useState<Pengaduan["kategori"]>("Kebersihan");
  const [deskripsi, setDeskripsi] = useState("");
  
  // Responder feedback comment state
  const [komentarValue, setKomentarValue] = useState("");
  const [nextState, setNextState] = useState<"Baru" | "Diproses" | "Selesai">("Diproses");

  const isSecretaryOrRT = userRole === "Ketua RT" || userRole === "Sekretaris";

  // Category Badge styled coloring mapping
  const categoryStyles: Record<string, string> = {
    "Kebersihan": "bg-emerald-100 text-emerald-800 border-emerald-250",
    "Keamanan": "bg-indigo-100 text-indigo-800 border-indigo-250",
    "Infrastruktur": "bg-amber-100 text-amber-800 border-amber-250",
    "Sosial": "bg-purple-100 text-purple-800 border-purple-250",
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul || !deskripsi) {
      alert("Harap lengkapi judul aduan dan keterangannya!");
      return;
    }

    onAddPengaduan({
      judul,
      deskripsi,
      kategori,
      tanggal: new Date().toISOString().slice(0, 10),
      pelapor: username || "Warga Anonim",
      status: "Baru",
    });

    setIsReportOpen(false);
    setJudul("");
    setDeskripsi("");
    alert("Laporan pengaduan Anda berhasil dipublikasikan! Pengurus RT akan segera melihat dan menindaklanjuti.");
  };

  const handleOpenCommentModal = (p: Pengaduan) => {
    setCommentingP(p);
    setKomentarValue(p.komentar || "");
    setNextState(p.status);
    setIsCommentOpen(true);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentingP) {
      onUpdatePengaduan(commentingP.id, {
        komentar: komentarValue,
        status: nextState,
      });
      setIsCommentOpen(false);
      setCommentingP(null);
      alert("Respon tanggapan pengadu dan update status berhasil disimpan.");
    }
  };

  return (
    <div className="space-y-6">

      {/* Header card banner */}
      <div className="bg-white border border-neutral-100 rounded-xl p-4 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-sans font-bold text-gray-900 text-sm">Aduan & Keluhan Warga Lingkungan</h4>
          <p className="text-[10px] text-neutral-400 font-medium">Laporkan kendala kebersihan, keamanan, infrastruktur rusak, atau masalah sosial.</p>
        </div>

        <button
          id="add-aduan-board-btn"
          onClick={() => setIsReportOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors shadow-2xs cursor-pointer w-full md:w-auto"
        >
          <Plus className="h-4 w-4" /> Laporkan Masalah Lingkungan
        </button>
      </div>

      {/* COMPLAINTS TILES GRID COLLAGE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {pengaduanList.length === 0 ? (
          <div className="col-span-full bg-white p-12 text-center text-neutral-400 border border-neutral-100 rounded-xl">
            Belum ada aduan warga yang tertulis di papan bulletin.
          </div>
        ) : (
          pengaduanList.map((p) => (
            <div 
              key={p.id} 
              className="bg-white border border-neutral-100 rounded-xl overflow-hidden shadow-2xs flex flex-col justify-between"
            >
              
              {/* Header category and dates */}
              <div className="p-5">
                <div className="flex items-center justify-between mb-3.5">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide border ${categoryStyles[p.kategori]}`}>
                    {p.kategori}
                  </span>
                  
                  {/* Status Indicator */}
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-widest
                    ${p.status === "Baru" ? "bg-blue-50 text-blue-800 border border-blue-250 animate-pulse" : ""}
                    ${p.status === "Diproses" ? "bg-amber-50 text-amber-800 border border-amber-250" : ""}
                    ${p.status === "Selesai" ? "bg-emerald-55 text-emerald-800" : ""}`}
                  >
                    {p.status}
                  </span>
                </div>

                <h4 className="font-sans font-bold text-gray-950 text-sm leading-snug">{p.judul}</h4>
                <p className="text-xs text-neutral-600 mt-2 leading-relaxed">{p.deskripsi}</p>

                <div className="flex items-center gap-3 text-[10px] text-neutral-450 font-semibold mt-4">
                  <span>Pelapor: @{p.pelapor}</span>
                  <span>•</span>
                  <span>Diserahkan: {p.tanggal}</span>
                </div>

                {/* Response Commentary Display */}
                {p.komentar ? (
                  <div className="mt-4 p-3 bg-emerald-50/30 rounded-lg border border-emerald-100/50">
                    <span className="text-[9px] uppercase font-bold text-emerald-800 block mb-1 tracking-wide">
                      Tanggapan Pengurus RT:
                    </span>
                    <p className="text-xs text-emerald-950 leading-relaxed italic">
                      "{p.komentar}"
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 p-3 bg-neutral-50 rounded-lg text-xs border border-dashed border-neutral-200 text-neutral-450 text-center italic">
                    Belum mendapatkan tanggapan/solusi resmi pengurus RT.
                  </div>
                )}
              </div>

              {/* Responder action buttons */}
              <div className="px-5 py-2.5 bg-neutral-50/75 border-t border-neutral-100 flex justify-between items-center text-xs">
                
                {isSecretaryOrRT ? (
                  <button
                    id={`respond-aduan-btn-${p.id}`}
                    onClick={() => handleOpenCommentModal(p)}
                    className="text-xs text-emerald-700 font-bold hover:text-emerald-900 inline-flex items-center gap-1.5"
                  >
                    <Settings className="h-3.5 w-3.5" /> Berikan Respon Resmi / Tindak Lanjut
                  </button>
                ) : (
                  <span className="text-[10px] text-neutral-400 font-medium">
                    {p.status === "Selesai" ? "Isu dinyatakan Selesai" : "Menunggu mediasi RT"}
                  </span>
                )}

                {/* Soft Delete */}
                {isSecretaryOrRT && (
                  <button
                    id={`del-aduan-btn-${p.id}`}
                    onClick={() => {
                      if (confirm("Buang aduan warga ini dari arsip bulletin?")) {
                        onDeletePengaduan(p.id);
                      }
                    }}
                    className="p-1 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}

              </div>

            </div>
          ))
        )}
      </div>

      {/* WARGA REPORT ADUAN MODAL */}
      {isReportOpen && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-neutral-100 max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-150 bg-neutral-50 flex justify-between items-center">
              <span className="font-bold text-sm text-gray-950 font-sans">Laporkan Kendala Wilayah</span>
              <button onClick={() => setIsReportOpen(false)} className="text-neutral-450 hover:text-gray-950">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleReportSubmit} className="p-6 space-y-4">
              
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Kategori Isu Masalah
                </label>
                <select
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value as any)}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-hidden"
                >
                  <option value="Kebersihan">Kebersihan (Sampah, Selokan, Tebasan Dahan)</option>
                  <option value="Keamanan">Keamanan (Ronda, Kendaraan Asing, Gangguan)</option>
                  <option value="Infrastruktur">Infrastruktur (Lampu PJU, Paving Retak, Pos Ronda)</option>
                  <option value="Sosial">Sosial (Perselisihan, Bising, Ketertiban)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Judul Ringkas Aduan <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder="Mis: Lampu Tiang Listrik Depan Rumah No 10 Mati"
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:border-rose-600"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Deskripsi Lengkap / Keterangan Isu <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Ceritakan kronologis kejadian, lokasi persis, dan dampak masalah..."
                  rows={4}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-neutral-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsReportOpen(false)}
                  className="px-4 py-2 border border-neutral-200 text-neutral-600 rounded-lg text-xs font-bold hover:bg-neutral-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 text-white rounded-lg text-xs font-bold hover:bg-rose-700 shadow-sm cursor-pointer"
                >
                  Cetak Laporan
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ADVANCE COMMENTARY RESOLVE RESPONSE MODAL (RT ONLY) */}
      {isCommentOpen && commentingP && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-neutral-100 max-w-sm w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-150 bg-neutral-50 flex justify-between items-center">
              <span className="font-bold text-sm text-gray-950 font-sans">Verifikasi & Respon Pengaduan</span>
              <button onClick={() => setIsCommentOpen(false)} className="text-neutral-450 hover:text-gray-950">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleCommentSubmit} className="p-6 space-y-4">
              
              <div>
                <p className="text-[10px] text-neutral-420 font-bold uppercase">Judul Aduan</p>
                <p className="text-xs font-bold text-gray-900 mt-1 leading-snug">{commentingP.judul}</p>
              </div>

              {/* Status trigger updates */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Status Penanganan
                </label>
                <select
                  value={nextState}
                  onChange={(e) => setNextState(e.target.value as any)}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-hidden"
                >
                  <option value="Baru">Baru (Belum Ditinjau)</option>
                  <option value="Diproses">Diproses (Sedang dalam penindakan)</option>
                  <option value="Selesai">Selesai (Sudah dicarikan jalan keluar)</option>
                </select>
              </div>

              {/* Comment text */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Berikan Tanggapan / Solusi Tertulis
                </label>
                <textarea
                  required
                  value={komentarValue}
                  onChange={(e) => setKomentarValue(e.target.value)}
                  placeholder="Mis: Petugas kebersihan kompleks sudah diinstruksikan mengangkut sampah tersebut hari ini pukul 14.00 WIB."
                  rows={4}
                  className="w-full border border-neutral-200 rounded-lg p-3 text-xs focus:outline-hidden"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setIsCommentOpen(false)}
                  className="px-4 py-2 border border-neutral-200 text-neutral-600 rounded-lg text-xs font-bold hover:bg-neutral-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 shadow-sm cursor-pointer"
                >
                  Simpan Respon
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
