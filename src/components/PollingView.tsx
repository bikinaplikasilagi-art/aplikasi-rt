import React, { useState } from "react";
import { 
  Vote, Plus, Trash2, X, Clock, HelpCircle, 
  Check, Percent, PieChart, BarChart2 
} from "lucide-react";
import { Polling } from "../types";

interface PollingViewProps {
  pollingList: any[];
  onAddPolling: (p: Omit<Polling, "id" | "is_deleted" | "createdAt">) => void;
  onCastVote: (pollingId: string, choice: string) => void;
  userRole: string;
  userId: string;
}

export default function PollingView({
  pollingList,
  onAddPolling,
  onCastVote,
  userRole,
  userId
}: PollingViewProps) {
  const [isPollOpen, setIsPollOpen] = useState(false);
  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [optionsInput, setOptionsInput] = useState("Setuju\nTidak Setuju\nGolput");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));

  const isSecretaryOrRT = userRole === "Ketua RT" || userRole === "Sekretaris";

  const handlePollSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul || !deskripsi) {
      alert("Harap lengkapi judul dan deskripsi jajak pendapat!");
      return;
    }

    const cleanedOptions = optionsInput
      .split("\n")
      .map(o => o.trim())
      .filter(o => o.length > 0);

    if (cleanedOptions.length < 2) {
      alert("Harap masukkan minimal 2 pilihan jawaban!");
      return;
    }

    onAddPolling({
      judul,
      deskripsi,
      pilihan_jawaban: cleanedOptions,
      tanggal_mulai: startDate,
      tanggal_selesai: endDate,
      status: "Aktif",
    });

    setIsPollOpen(false);
    setJudul("");
    setDeskripsi("");
    setOptionsInput("Setuju\nTidak Setuju\nGolput");
    alert("Jajak pendapat polling baru disebarkan secara resmi!");
  };

  return (
    <div className="space-y-6">

      {/* header statistics bar */}
      <div className="bg-white border border-neutral-100 rounded-xl p-4 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-sans font-bold text-gray-900 text-sm">Jajak Pendapat & Polling Warga</h4>
          <p className="text-[10px] text-neutral-400 font-medium">Bantu pimpinan RT mengambil keputusan bijak dengan menyuarakan aspirasi Anda.</p>
        </div>

        {isSecretaryOrRT && (
          <button
            id="create-poll-btn"
            onClick={() => setIsPollOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 transition-colors shadow-2xs cursor-pointer w-full md:w-auto"
          >
            <Plus className="h-4 w-4" /> Luncurkan Polling Baru
          </button>
        )}
      </div>

      {/* POLLING LIST TILES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {pollingList.length === 0 ? (
          <div className="col-span-full bg-white p-12 text-center text-neutral-400 border border-neutral-100 rounded-xl">
            Tidak ada polling atau jajak pendapat aktif saat ini.
          </div>
        ) : (
          pollingList.map((p) => {
            const votes = p.votesDetail || [];
            
            // Check if active user already cast their choice
            const myVote = votes.find((v: any) => v.user_id === userId);
            const myChoice = myVote ? myVote.pilihan : null;

            // Compute metrics counts
            const totalVotes = votes.length;
            const choiceCounts: Record<string, number> = {};
            p.pilihan_jawaban.forEach((ans: string) => {
              choiceCounts[ans] = votes.filter((v: any) => v.pilihan === ans).length;
            });

            return (
              <div 
                key={p.id} 
                className="bg-white border border-neutral-100 rounded-xl p-5 shadow-2xs hover:border-emerald-150 transition-colors flex flex-col justify-between"
              >
                
                {/* Core Header info */}
                <div>
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <span className="text-[10px] font-sans uppercase font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-150">
                      Polling {p.status}
                    </span>
                    <span className="text-[9px] text-neutral-400 font-semibold inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> Berakhir: {p.tanggal_selesai}
                    </span>
                  </div>

                  <h4 className="font-sans font-bold text-gray-950 text-base">{p.judul}</h4>
                  <p className="text-xs text-neutral-550 mt-1.5 leading-relaxed">{p.deskripsi}</p>
                </div>

                {/* Voter Submission Option Buttons vs Results Progress bars */}
                <div className="mt-6 space-y-4">
                  {myChoice ? (
                    
                    // Show live results bar calculations once voted
                    <div className="space-y-3.5">
                      <div className="bg-emerald-50/50 p-2 text-center border border-emerald-100 rounded text-[10px] font-bold text-emerald-800">
                        Pilihan Anda Terkirim: "{myChoice}" • Terima kasih atas suara Anda!
                      </div>

                      <div className="space-y-2.5">
                        {p.pilihan_jawaban.map((ans: string) => {
                          const count = choiceCounts[ans] || 0;
                          const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                          return (
                            <div key={ans} className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className={`font-semibold ${ans === myChoice ? "text-emerald-800 font-bold" : "text-gray-700"}`}>
                                  {ans} {ans === myChoice && "✓"}
                                </span>
                                <span className="text-neutral-500 font-bold">{count} Suara ({pct}%)</span>
                              </div>
                              <div className="h-2 w-full bg-neutral-100 rounded-full overflow-hidden">
                                <div 
                                  style={{ width: `${pct}%` }} 
                                  className={`h-full rounded-full ${ans === myChoice ? "bg-emerald-600" : "bg-neutral-400"}`} 
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  ) : (

                    // Let user click to vote live
                    <div className="space-y-2">
                      <p className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider mb-2">
                        Pilih Jawaban Anda:
                      </p>
                      
                      <div className="grid grid-cols-1 gap-2">
                        {p.pilihan_jawaban.map((ans: string) => (
                          <button
                            key={ans}
                            id={`vote-option-${p.id}-${ans}`}
                            onClick={() => {
                              onCastVote(p.id, ans);
                            }}
                            className="w-full text-left p-3 border border-neutral-200 rounded-lg text-xs font-semibold text-neutral-700 hover:bg-emerald-50 hover:border-emerald-350 hover:text-emerald-900 transition-colors flex items-center justify-between"
                          >
                            <span>{ans}</span>
                            <Vote className="h-3.5 w-3.5 text-neutral-400" />
                          </button>
                        ))}
                      </div>
                    </div>

                  )}
                </div>

                {/* Footer totals counts */}
                <div className="mt-5 pt-3.5 border-t border-neutral-100 flex items-center justify-between text-[10px] text-neutral-450 font-bold">
                  <span>Partisipasi: {totalVotes} Warga masuk suara</span>
                  <span>RT 01 / RW 03</span>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* CREATE POLLING INPUT FORM MODAL */}
      {isPollOpen && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-neutral-100 max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-150 bg-neutral-50 flex justify-between items-center">
              <span className="font-bold text-sm text-gray-950 font-sans">Luncurkan Polling Aspirasi</span>
              <button onClick={() => setIsPollOpen(false)} className="text-neutral-450 hover:text-gray-950">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handlePollSubmit} className="p-6 space-y-4">
              
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Topik Jajak Pendapat / Judul Polling <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder="Mis: Pengadaan portal otomatis gerbang RT 01"
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Deskripsi Latar Belakang Polling <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Uraikan urgensi polling, tujuan program, dan dampak keuangan..."
                  rows={3}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Pilihan Jawaban (Satu Pilihan Per Baris)
                </label>
                <textarea
                  required
                  value={optionsInput}
                  onChange={(e) => setOptionsInput(e.target.value)}
                  placeholder="Masukkan jawaban..."
                  rows={4}
                  className="w-full border border-neutral-200 rounded-lg p-3 text-xs font-mono focus:outline-hidden"
                />
                <span className="text-[9px] text-neutral-400 mt-1 block leading-normal">
                  *Tulis minimal 2 opsi. e.g. "Sangat Setuju" di baris pertama, "Ada Keberatan" di baris kedua.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                    Tanggal Mulai
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full border border-neutral-200 rounded-lg px-4 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                    Tanggal Selesai
                  </label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full border border-neutral-200 rounded-lg px-4 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-neutral-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsPollOpen(false)}
                  className="px-4 py-2 border border-neutral-200 text-neutral-600 rounded-lg text-xs font-bold hover:bg-neutral-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 shadow-sm cursor-pointer"
                >
                  Luncurkan Polling
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
