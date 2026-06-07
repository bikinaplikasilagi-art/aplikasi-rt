import React, { useState } from "react";
import { 
  Megaphone, Calendar, Plus, Trash2, X, Clock, MapPin, 
  User, ChevronRight, FileText, Globe, Volume2 
} from "lucide-react";
import { Pengumuman, Agenda } from "../types";

interface InformasiViewProps {
  pengumumanList: Pengumuman[];
  agendaList: Agenda[];
  onAddPengumuman: (p: Omit<Pengumuman, "id" | "is_deleted" | "createdAt">) => void;
  onAddAgenda: (a: Omit<Agenda, "id" | "is_deleted" | "createdAt">) => void;
  onDeletePengumuman: (id: string) => void;
  onDeleteAgenda: (id: string) => void;
  userRole: string;
}

export default function InformasiView({
  pengumumanList,
  agendaList,
  onAddPengumuman,
  onAddAgenda,
  onDeletePengumuman,
  onDeleteAgenda,
  userRole
}: InformasiViewProps) {
  
  const [innerTab, setInnerTab] = useState<"news" | "events">("news");
  const [isAnnounceOpen, setIsAnnounceOpen] = useState(false);
  const [isAgendaOpen, setIsAgendaOpen] = useState(false);

  // Form Announcement states
  const [announceTitle, setAnnounceTitle] = useState("");
  const [announceContent, setAnnounceContent] = useState("");
  const [announceStatus, setAnnounceStatus] = useState<"Aktif" | "Draft">("Aktif");

  // Form Agenda states
  const [agendaName, setAgendaName] = useState("");
  const [agendaDesc, setAgendaDesc] = useState("");
  const [agendaLoc, setAgendaLoc] = useState("");
  const [agendaDate, setAgendaDate] = useState("");
  const [agendaTime, setAgendaTime] = useState("");
  const [agendaPIC, setAgendaPIC] = useState("");

  const isSecretaryOrRT = userRole === "Ketua RT" || userRole === "Sekretaris";

  // Handle Announce Add
  const handleAnnounceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announceTitle || !announceContent) {
      alert("Harap lengkapi judul dan isi pengumuman!");
      return;
    }

    onAddPengumuman({
      judul: announceTitle,
      isi: announceContent,
      status: announceStatus,
      tanggal_publikasi: new Date().toISOString().slice(0, 10),
    });

    setIsAnnounceOpen(false);
    setAnnounceTitle("");
    setAnnounceContent("");
    alert("Pengumuman baru resmi terbit! Notifikasi telah disalurkan kepada seluruh Warga.");
  };

  // Handle Agenda Add
  const handleAgendaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agendaName || !agendaDate) {
      alert("Harap lengkapi nama kegiatan dan tanggalnya!");
      return;
    }

    onAddAgenda({
      nama_kegiatan: agendaName,
      deskripsi: agendaDesc,
      lokasi: agendaLoc || "Lingkungan RT 01",
      tanggal: agendaDate,
      jam: agendaTime || "08:00",
      penanggung_jawab: agendaPIC || "Sekretaris RT",
    });

    setIsAgendaOpen(false);
    setAgendaName("");
    setAgendaDesc("");
    setAgendaLoc("");
    setAgendaPIC("");
    alert("Agenda kegiatan rukun tetangga berhasil didaftarkan di kalender!");
  };

  return (
    <div className="space-y-6">

      {/* Main Switchers tab menu */}
      <div className="bg-white border border-neutral-100 rounded-xl p-4 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* News and events toggle buttons */}
        <div className="flex bg-neutral-100 p-1.5 rounded-lg w-full md:w-auto">
          <button
            id="tab-info-news"
            onClick={() => setInnerTab("news")}
            className={`flex-1 md:flex-initial px-4 py-1.5 rounded-md text-xs font-bold transition-all inline-flex items-center gap-1.5 justify-center
              ${innerTab === "news" 
                ? "bg-white text-emerald-800 shadow-2xs" 
                : "text-neutral-500 hover:text-gray-900"}`}
          >
            <Megaphone className="h-4 w-4" /> Pengumuman Warga ({pengumumanList.length})
          </button>
          
          <button
            id="tab-info-events"
            onClick={() => setInnerTab("events")}
            className={`flex-1 md:flex-initial px-4 py-1.5 rounded-md text-xs font-bold transition-all inline-flex items-center gap-1.5 justify-center
              ${innerTab === "events" 
                ? "bg-white text-emerald-800 shadow-2xs" 
                : "text-neutral-500 hover:text-gray-900"}`}
          >
            <Calendar className="h-4 w-4" /> Agenda Kegiatan ({agendaList.length})
          </button>
        </div>

        {/* Dynamic add button according to tab state */}
        {isSecretaryOrRT && (
          <div>
            {innerTab === "news" ? (
              <button
                id="add-ann-btn"
                onClick={() => setIsAnnounceOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 transition-colors cursor-pointer w-full md:w-auto"
              >
                <Plus className="h-4 w-4" /> Buat Pengumuman
              </button>
            ) : (
              <button
                id="add-agenda-btn"
                onClick={() => setIsAgendaOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 transition-colors cursor-pointer w-full md:w-auto"
              >
                <Plus className="h-4 w-4" /> Daftarkan Agenda
              </button>
            )}
          </div>
        )}

      </div>

      {/* RENDER TAB 1: ANNOUNCEMENTS bulletin */}
      {innerTab === "news" && (
        <div className="space-y-4">
          {pengumumanList.length === 0 ? (
            <div className="bg-white border p-12 text-center text-neutral-450 rounded-xl">
              Tidak ada pengumuman terdaftar saat ini.
            </div>
          ) : (
            pengumumanList.map((pnm) => (
              <div 
                key={pnm.id} 
                className="bg-white border border-neutral-100 rounded-xl p-5 shadow-2xs hover:border-emerald-150 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                      <Volume2 className="h-4.5 w-4.5 animate-bounce duration-1000" />
                    </div>
                    <div>
                      <h4 className="font-sans font-bold text-gray-950 text-base">{pnm.judul}</h4>
                      <div className="flex items-center gap-2.5 text-[10px] text-neutral-450 font-bold mt-1">
                        <span>Publikasi: {pnm.tanggal_publikasi}</span>
                        <span>•</span>
                        <span className={`px-1.5 py-0.2 rounded text-[9px] uppercase font-extrabold tracking-wider
                          ${pnm.status === "Aktif" ? "bg-emerald-100 text-emerald-800" : "bg-neutral-150 text-neutral-600"}`}
                        >
                          {pnm.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Delete trigger for moderators */}
                  {isSecretaryOrRT && (
                    <button
                      id={`del-ann-btn-${pnm.id}`}
                      onClick={() => {
                        if (confirm(`Hapus pengumuman "${pnm.judul}"?`)) {
                          onDeletePengumuman(pnm.id);
                        }
                      }}
                      className="text-neutral-420 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded transition-colors"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  )}

                </div>

                <p className="text-xs text-neutral-700 leading-relaxed mt-4 bg-neutral-50/50 p-4 rounded-lg whitespace-pre-line border border-neutral-100">
                  {pnm.isi}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* RENDER TAB 2: COMMUNITIVE EVENT AGENDA */}
      {innerTab === "events" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {agendaList.length === 0 ? (
            <div className="col-span-full bg-white border p-12 text-center text-neutral-450 rounded-xl">
              Belum ada rencana agenda kegiatan.
            </div>
          ) : (
            agendaList.map((ag) => (
              <div 
                key={ag.id} 
                className="bg-white border border-neutral-100 rounded-xl overflow-hidden shadow-2xs flex flex-col justify-between hover:border-emerald-150 transition-colors"
              >
                
                {/* Agenda Content */}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="h-10 w-10.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-100 flex flex-col items-center justify-center font-sans tracking-tight">
                      <span className="text-[9px] uppercase font-bold leading-none">
                        {new Date(ag.tanggal).toLocaleDateString("id-ID", { month: "short" })}
                      </span>
                      <span className="text-sm font-bold leading-none mt-1">
                        {new Date(ag.tanggal).toLocaleDateString("id-ID", { day: "numeric" })}
                      </span>
                    </div>

                    <div className="flex-1">
                      <h4 className="font-sans font-bold text-gray-950 text-xs sm:text-sm">{ag.nama_kegiatan}</h4>
                      <div className="flex flex-wrap gap-2.5 text-[10px] text-neutral-450 font-semibold mt-1">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.2 w-3.2" /> {ag.jam} WIB
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.2 w-3.2" /> {ag.lokasi}
                        </span>
                      </div>
                    </div>

                    {isSecretaryOrRT && (
                      <button
                        id={`del-agenda-btn-${ag.id}`}
                        onClick={() => {
                          if (confirm(`Hapus agenda kegiatan "${ag.nama_kegiatan}"?`)) {
                            onDeleteAgenda(ag.id);
                          }
                        }}
                        className="text-neutral-400 hover:text-rose-600 hover:bg-rose-50 p-1 rounded"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-neutral-600 leading-normal mt-3 bg-neutral-50/50 p-3 rounded-lg border border-neutral-100">
                    {ag.deskripsi || "Tanpa rincian deskripsi tambahan."}
                  </p>
                </div>

                {/* Footer and responsible person info */}
                <div className="px-5 py-2.5 bg-neutral-50/70 border-t border-neutral-100 text-[10px] font-bold text-neutral-500 inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-neutral-400" /> Penanggung Jawab: {ag.penanggung_jawab}
                </div>

              </div>
            ))
          )}
        </div>
      )}

      {/* CREATE ANNOUNCEMENT FORM MODAL */}
      {isAnnounceOpen && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-neutral-100 max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-150 bg-neutral-50 flex justify-between items-center">
              <span className="font-bold text-sm text-gray-950 font-sans">Terbitkan Pengumuman Pengurus RT</span>
              <button onClick={() => setIsAnnounceOpen(false)} className="text-neutral-450 hover:text-gray-950">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleAnnounceSubmit} className="p-6 space-y-4">
              
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Judul Pengumuman <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={announceTitle}
                  onChange={(e) => setAnnounceTitle(e.target.value)}
                  placeholder="Contoh: Pemberitahuan Pemadaman Listrik PLN Bergilir"
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Konten Pengumuman (Isi) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  value={announceContent}
                  onChange={(e) => setAnnounceContent(e.target.value)}
                  placeholder="Tulis maklumat lengkap yang ingin disampaikan ke seluruh kepala keluarga..."
                  rows={6}
                  className="w-full border border-neutral-200 rounded-lg p-3 text-xs focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Status Publikasi
                </label>
                <select
                  value={announceStatus}
                  onChange={(e) => setAnnounceStatus(e.target.value as any)}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-hidden"
                >
                  <option value="Aktif">Aktif (Langsung Diterbitkan)</option>
                  <option value="Draft">Draft (Arsip Pengurus)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAnnounceOpen(false)}
                  className="px-4 py-2 border border-neutral-200 text-neutral-600 rounded-lg text-xs font-bold hover:bg-neutral-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 shadow-sm cursor-pointer"
                >
                  Terbitkan Maklumat
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* CREATE CALENDAR EVENTS MODAL */}
      {isAgendaOpen && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-neutral-100 max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-150 bg-neutral-50 flex justify-between items-center">
              <span className="font-bold text-sm text-gray-950 font-sans">Jadwalkan Agenda Kegiatan Baru</span>
              <button onClick={() => setIsAgendaOpen(false)} className="text-neutral-450 hover:text-gray-950">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleAgendaSubmit} className="p-6 space-y-4">
              
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Nama Kegiatan / Acara <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={agendaName}
                  onChange={(e) => setAgendaName(e.target.value)}
                  placeholder="Mis: Kerja Bakti Massal Kebersihan Selokan"
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Rincian Deskripsi Kegiatan
                </label>
                <textarea
                  value={agendaDesc}
                  onChange={(e) => setAgendaDesc(e.target.value)}
                  placeholder="Tulis tata tertib, perlengkapan yang perlu dibawa warga, atau tata tertib acara..."
                  rows={3}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    required
                    value={agendaDate}
                    onChange={(e) => setAgendaDate(e.target.value)}
                    className="w-full border border-neutral-200 rounded-lg px-4 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                    Jam Acara (WIB)
                  </label>
                  <input
                    type="text"
                    value={agendaTime}
                    onChange={(e) => setAgendaTime(e.target.value)}
                    placeholder="Contoh: 08:30 s/d Selesai"
                    className="w-full border border-neutral-200 rounded-lg px-4 py-2 text-xs focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                    Lokasi Berkumpul
                  </label>
                  <input
                    type="text"
                    value={agendaLoc}
                    onChange={(e) => setAgendaLoc(e.target.value)}
                    placeholder="Mis: Balai RT 01"
                    className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                    Penanggung Jawab (PIC)
                  </label>
                  <input
                    type="text"
                    value={agendaPIC}
                    onChange={(e) => setAgendaPIC(e.target.value)}
                    placeholder="Mis: Sekretaris / Ibu PKK"
                    className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-neutral-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsAgendaOpen(false)}
                  className="px-4 py-2 border border-neutral-200 text-neutral-600 rounded-lg text-xs font-bold hover:bg-neutral-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 shadow-sm cursor-pointer"
                >
                  Jadwalkan Agenda
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
