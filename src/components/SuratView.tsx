import React, { useState } from "react";
import { 
  FileText, Search, Plus, Check, X, FileCheck, 
  Download, Calendar, AlertCircle, Eye, RefreshCw, UserCheck 
} from "lucide-react";
import { Surat, Warga } from "../types";

interface SuratViewProps {
  suratList: Surat[];
  wargaList: Warga[];
  onAddSurat: (s: Omit<Surat, "id" | "is_deleted" | "createdAt" | "updatedAt">) => void;
  onUpdateStatusSurat: (id: string, status: "Draft" | "Diajukan" | "Diverifikasi Sekretaris" | "Disetujui Ketua RT" | "Ditolak") => void;
  onDeleteSurat: (id: string) => void;
  userRole: string;
  username: string;
}

export default function SuratView({
  suratList,
  wargaList,
  onAddSurat,
  onUpdateStatusSurat,
  onDeleteSurat,
  userRole,
  username
}: SuratViewProps) {
  
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [viewingS, setViewingS] = useState<Surat | null>(null);

  // Form states
  const [namaPemohon, setNamaPemohon] = useState("");
  const [nik, setNik] = useState("");
  const [jenisSurat, setJenisSurat] = useState<Surat["jenis_surat"]>("Surat Pengantar");
  const [keperluan, setKeperluan] = useState("");

  const isSecretary = userRole === "Sekretaris";
  const isRT = userRole === "Ketua RT";
  const isWarga = userRole === "Warga";

  // Pre-fill citizen information for their convenience
  React.useEffect(() => {
    if (isWarga && username) {
      const activeCitizen = wargaList.find(w => w.nama_lengkap.toLowerCase().replace(/\s+/g, "") === username.toLowerCase() || w.nik.startsWith("3273"));
      if (activeCitizen) {
        setNamaPemohon(activeCitizen.nama_lengkap);
        setNik(activeCitizen.nik);
      } else {
        setNamaPemohon("Budi Santoso");
        setNik("3273011111110001");
      }
    }
  }, [isWarga, username, wargaList]);

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaPemohon || !nik || !keperluan) {
      alert("Harap isi seluruh kolom wajib!");
      return;
    }

    onAddSurat({
      nomor_surat: "PENDING",
      nama_pemohon: namaPemohon,
      nik: nik,
      jenis_surat: jenisSurat,
      keperluan,
      tanggal: new Date().toISOString().slice(0, 10),
      status: "Diajukan",
    });

    setIsRequestOpen(false);
    setKeperluan("");
    alert("Permohonan surat berhasil dikirim! Sekretaris akan segera melakukan verifikasi berkas.");
  };

  // Automated System PDF creation download simulation
  const handleDownloadLetter = (sTarget: Surat) => {
    const code = sTarget.nomor_surat;
    const documentBody = `
================================================================================
                      RUKUN TETANGGA 01 / RUKUN WARGA 03
                     KELURAHAN TAMANSARI, KOTA BANDUNG
================================================================================

                               SURAT KETERANGAN / PENGANTAR
                               Nomor: ${code}

Yang bertanda tangan di bawah ini, Pengurus Rukun Tetangga 01 RW 03 Kelurahan Tamansari,
menyatakan dengan sebenarnya bahwa:

Nama Lengkap      : ${sTarget.nama_pemohon}
NIK / No. KTP      : ${sTarget.nik}
Kewarganegaraan   : Indonesia
Alamat Tinggal    : Lingkungan RT 01 Kelurahan Tamansari

Warga tersebut di atas adalah benar penduduk tetap/sementara yang tinggal di wilayah RT 01
dan memiliki kelakuan baik di lingkungan bertetangga.

Surat Keterangan/Pengantar ini diterbitkan secara resmi untuk memenuhi keperluan:
"${sTarget.keperluan}"

Demikian Surat Keterangan/Pengantar ini dibuat dengan sebenar-benarnya untuk dipergunakan
sebagaimana mestinya oleh pemohon.

Terbit Pada Tanggal: ${sTarget.tanggal}

                 Petugas Verifikator,                     Ketua RT 01 RW 03,
                 
                 
                   [SEKRETARIS RT]                         [KETUA RT SIGNED]
                  (Sekretaris RT 01)                    (Drs. H. Mulyadi Saputra)

================================================================================
             Validitas surat dapat diverifikasi online melalui portal RT Digital
================================================================================
    `;

    const blob = new Blob([documentBody], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Surat-${sTarget.jenis_surat.replace(/\s+/g, "_")}-${sTarget.nama_pemohon.replace(/\s+/g, "_")}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">

      {/* header statistics bar */}
      <div className="bg-white border border-neutral-100 rounded-xl p-4 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-sans font-bold text-gray-900 text-sm">Persuratan & Administrasi Kelurahan</h4>
          <p className="text-[10px] text-neutral-400 font-medium">Buat permohonan surat pengantar, usaha, nikah, domisili, atau SKTM online.</p>
        </div>

        {/* Warga Request trigger */}
        {isWarga && (
          <button
            id="req-surat-btn"
            onClick={() => setIsRequestOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 transition-colors shadow-2xs cursor-pointer w-full md:w-auto"
          >
            <Plus className="h-4 w-4" /> Ajukan Surat Pengantar
          </button>
        )}
      </div>

      {/* LIST OF CURRENT DEPOSITS OF PAPERS */}
      <div className="bg-white border border-neutral-100 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50/75 border-b border-neutral-150 text-[10px] uppercase font-bold tracking-wider text-neutral-500">
                <th className="px-5 py-3">No. Surat</th>
                <th className="px-5 py-3">Nama Pemohon</th>
                <th className="px-5 py-3">Jenis Surat</th>
                <th className="px-5 py-3">Keperluan Adat</th>
                <th className="px-5 py-3">Tanggal Ajuan</th>
                <th className="px-5 py-3">Status Dokumen</th>
                <th className="px-5 py-3 text-right">Verifikasi & Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs text-gray-700">
              {suratList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-neutral-400">
                    Belum ada pengajuan surat yang terdaftar saat ini.
                  </td>
                </tr>
              ) : (
                suratList.map((s) => (
                  <tr key={s.id} className="hover:bg-neutral-50/50 transition-colors">
                    <td className="px-5 py-4 font-mono font-bold text-gray-950">{s.nomor_surat || "PENDING"}</td>
                    <td className="px-5 py-4">
                      <div>
                        <p className="font-bold text-gray-900">{s.nama_pemohon}</p>
                        <span className="text-[10px] text-neutral-450 font-semibold font-mono tracking-wide">NIK: {s.nik}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-semibold text-emerald-850">{s.jenis_surat}</td>
                    <td className="px-5 py-4 text-neutral-600 max-w-xs truncate">{s.keperluan}</td>
                    <td className="px-5 py-4 font-medium text-neutral-500">{s.tanggal}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide
                        ${s.status === "Diajukan" ? "bg-blue-50 text-blue-800 border border-blue-200" : ""}
                        ${s.status === "Diverifikasi Sekretaris" ? "bg-amber-50 text-amber-800 border border-amber-200" : ""}
                        ${s.status === "Disetujui Ketua RT" ? "bg-emerald-55 text-emerald-800" : ""}
                        ${s.status === "Ditolak" ? "bg-rose-50 text-rose-800 border border-rose-250" : ""}`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      
                      {/* Step-by-Step State Flow button triggers */}
                      <div className="inline-flex gap-1.5 justify-end">
                        
                        {/* Secretary Verification Trigger */}
                        {s.status === "Diajukan" && isSecretary && (
                          <button
                            id={`sec-verif-btn-${s.id}`}
                            onClick={() => onUpdateStatusSurat(s.id, "Diverifikasi Sekretaris")}
                            className="px-2.5 py-1 bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-300 rounded text-[10px] font-bold inline-flex items-center gap-1"
                          >
                            <UserCheck className="h-3 w-3" /> Verifikasi
                          </button>
                        )}

                        {/* RT Final Approval Trigger */}
                        {s.status === "Diverifikasi Sekretaris" && isRT && (
                          <div className="flex gap-1">
                            <button
                              id={`rt-approve-ok-${s.id}`}
                              onClick={() => {
                                onUpdateStatusSurat(s.id, "Disetujui Ketua RT");
                              }}
                              className="px-2.5 py-1 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-300 rounded text-[10px] font-bold inline-flex items-center gap-1"
                            >
                              <Check className="h-3 w-3" /> Setujui (Teken)
                            </button>
                            <button
                              id={`rt-approve-no-${s.id}`}
                              onClick={() => onUpdateStatusSurat(s.id, "Ditolak")}
                              className="px-2.5 py-1 bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-300 rounded text-[10px] font-bold inline-flex items-center gap-1"
                            >
                              <X className="h-3 w-3" /> Tolak
                            </button>
                          </div>
                        )}

                        {/* View Draft Details if pending */}
                        {(s.status === "Diajukan" || s.status === "Diverifikasi Sekretaris") && (
                          <button
                            onClick={() => {
                              setViewingS(s);
                            }}
                            className="p-1 px-2 border border-neutral-200 text-neutral-500 rounded text-[10px] inline-flex items-center gap-1"
                          >
                            <Eye className="h-3 w-3" /> Intip
                          </button>
                        )}

                        {/* Download Document Button */}
                        {s.status === "Disetujui Ketua RT" && (
                          <button
                            id={`download-surat-${s.id}`}
                            onClick={() => handleDownloadLetter(s)}
                            className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded transition-colors shadow-2xs"
                          >
                            <Download className="h-3 w-3" /> Unduh Surat
                          </button>
                        )}

                      </div>

                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* WARGA PERMOHONAN DOCUMENT REQUEST FORM */}
      {isRequestOpen && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-neutral-100 max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-150 bg-neutral-50 flex justify-between items-center">
              <span className="font-bold text-sm text-gray-950 font-sans">Kirim Permohonan Surat Online</span>
              <button onClick={() => setIsRequestOpen(false)} className="text-neutral-450 hover:text-gray-950">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleRequestSubmit} className="p-6 space-y-4">
              
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Nama Warga Pemohon
                </label>
                <input
                  type="text"
                  required
                  readOnly={isWarga}
                  value={namaPemohon}
                  onChange={(e) => setNamaPemohon(e.target.value)}
                  className={`w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden
                    ${isWarga ? "bg-neutral-50 text-neutral-500 font-bold" : ""}`}
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  NIK (KTP) Pemohon
                </label>
                <input
                  type="text"
                  required
                  readOnly={isWarga}
                  value={nik}
                  onChange={(e) => setNik(e.target.value)}
                  className={`w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden
                    ${isWarga ? "bg-neutral-50 text-neutral-500 font-mono font-bold" : ""}`}
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Templat Surat Pembawa
                </label>
                <select
                  value={jenisSurat}
                  onChange={(e) => setJenisSurat(e.target.value as any)}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-hidden"
                >
                  <option value="Surat Pengantar">Surat Pengantar RT</option>
                  <option value="Surat Domisili">Surat Domisili Tinggal</option>
                  <option value="Surat Usaha">Surat Keterangan Usaha (SKU)</option>
                  <option value="Surat Keterangan Tidak Mampu">Surat Keterangan Tidak Mampu (SKTM)</option>
                  <option value="Surat Pengantar Nikah">Surat Pengantar Nikah (N1-N4)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Keperluan / Perihal Surat <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  value={keperluan}
                  onChange={(e) => setKeperluan(e.target.value)}
                  placeholder="Contoh: Mengurus kelengkapan lamaran kerja atau menerbitkan KTP Bandung Baru"
                  rows={3}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-55"
                />
              </div>

              <div className="bg-blue-50/50 rounded-xl p-3 border border-blue-200/40 text-[10px] text-blue-800 leading-relaxed">
                *Dokumen yang diajukan akan melalui verifikasi Sekretaris sebelum diteken secara digital oleh Ketua RT 01.
              </div>

              <div className="flex justify-end gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setIsRequestOpen(false)}
                  className="px-4 py-2 border border-neutral-200 text-neutral-600 rounded-lg text-xs font-bold hover:bg-neutral-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 shadow-sm cursor-pointer"
                >
                  Kirim Permohonan
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* VIEW DRAFT PREVIEW MODAL */}
      {viewingS && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-neutral-100 max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-150 bg-neutral-50 flex justify-between items-center">
              <span className="font-bold text-sm text-gray-950 font-sans">Draft Permohonan: {viewingS.jenis_surat}</span>
              <button onClick={() => setViewingS(null)} className="text-neutral-450 hover:text-gray-950">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100 space-y-3.5 text-xs text-neutral-800">
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-neutral-450 font-bold uppercase text-[9px]">Pemohon</span>
                  <span className="col-span-2 font-bold text-gray-950">{viewingS.nama_pemohon}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-neutral-450 font-bold uppercase text-[9px]">NIK</span>
                  <span className="col-span-2 font-mono font-bold">{viewingS.nik}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-neutral-450 font-bold uppercase text-[9px]">Jenis Surat</span>
                  <span className="col-span-2 font-semibold text-emerald-800">{viewingS.jenis_surat}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-neutral-450 font-bold uppercase text-[9px]">Perihal / Keperluan</span>
                  <span className="col-span-2 text-neutral-600 leading-normal">{viewingS.keperluan}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-neutral-450 font-bold uppercase text-[9px]">Tanggal</span>
                  <span>{viewingS.tanggal}</span>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-4">
                <button
                  onClick={() => setViewingS(null)}
                  className="px-5 py-2 bg-neutral-850 text-white rounded-lg text-xs font-bold hover:bg-neutral-900"
                >
                  Tutup Tampilan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
