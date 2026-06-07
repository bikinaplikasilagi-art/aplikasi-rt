import React, { useState } from "react";
import { 
  DollarSign, ListFilter, Plus, Check, X, Upload, 
  Eye, FileText, Calendar, AlertCircle, FileCheck 
} from "lucide-react";
import { Iuran, PembayaranIuran, Warga } from "../types";

interface IuranViewProps {
  iuranList: Iuran[];
  pembayaranList: PembayaranIuran[];
  wargaList: Warga[];
  onGenerateIuran: (i: Omit<Iuran, "id" | "createdAt" | "updatedAt">) => void;
  onUploadBukti: (id: string, buktiBase64: string) => void;
  onVerifyPembayaran: (id: string, status: "Lunas" | "Belum Bayar") => void;
  userRole: string;
  wargaId?: string;
}

export default function IuranView({
  iuranList,
  pembayaranList,
  wargaList,
  onGenerateIuran,
  onUploadBukti,
  onVerifyPembayaran,
  userRole,
  wargaId
}: IuranViewProps) {
  
  const [activeTab, setActiveTab] = useState<"bills" | "debtors" | "generate">("bills");
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [payingBillId, setPayingBillId] = useState<string | null>(null);
  
  // Base64 file string helper
  const [receiptBase64, setReceiptBase64] = useState("");

  // Create Iuran Billing States
  const [namaIuran, setNamaIuran] = useState<"Kebersihan" | "Keamanan" | "Sosial" | "Pembangunan">("Kebersihan");
  const [deskripsi, setDeskripsi] = useState("");
  const [nominal, setNominal] = useState(20000);
  const [bulan, setBulan] = useState("Juni");
  const [tahun, setTahun] = useState("2026");

  const isTreasurerOrRT = userRole === "Ketua RT" || userRole === "Bendahara";

  // Helper to map warga ID to full name
  const getWargaDetails = (wId: string) => {
    const wg = wargaList.find(w => w.id === wId);
    return wg ? { nama: wg.nama_lengkap, nik: wg.nik, noKk: wg.nomor_kk } : { nama: "Warga", nik: "-", noKk: "-" };
  };

  // Helper to map iuran ID to name & billing details
  const getIuranDetails = (iId: string) => {
    const iur = iuranList.find(i => i.id === iId);
    return iur ? { nama: iur.nama_iuran, nominal: iur.nominal, bulan: iur.bulan, tahun: iur.tahun } : { nama: "Iuran RT", nominal: 0, bulan: "", tahun: "" };
  };

  // List of billing items
  const filteredBills = pembayaranList.filter(bill => {
    // If standard Warga role, ONLY return their own bills
    if (userRole === "Warga" && wargaId) {
      return bill.warga_id === wargaId;
    }
    return true; // treasurer/RT sees all
  });

  const handleGenerateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nominal <= 0) {
      alert("Nominal iuran harus lebih besar dari 0.");
      return;
    }
    onGenerateIuran({
      nama_iuran: namaIuran,
      deskripsi: deskripsi || `Iuran bulanan warga sektor ${namaIuran}`,
      nominal,
      bulan,
      tahun,
    });
    setIsGenerateOpen(false);
    setDeskripsi("");
  };

  const handlePayTrigger = (billId: string) => {
    setPayingBillId(billId);
    // Draw dummy mock receipt file base64
    setReceiptBase64(`MOCK_BUKTI_TRANSFER_${Date.now()}`);
    setIsPayOpen(true);
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (payingBillId) {
      onUploadBukti(payingBillId, receiptBase64 || "BUKTI_IMAGE_STRING");
      setIsPayOpen(false);
      setPayingBillId(null);
      alert("Bukti pembayaran berhasil diupload! Menunggu verifikasi dari Bendahara.");
    }
  };

  return (
    <div className="space-y-6">

      {/* Header and Controller Tab */}
      <div className="bg-white border border-neutral-100 rounded-xl p-4 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Module Subtabs */}
        <div className="flex bg-neutral-100 p-1.5 rounded-lg w-full sm:w-auto">
          <button
            id="tab-bills"
            onClick={() => setActiveTab("bills")}
            className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-md text-xs font-bold transition-all
              ${activeTab === "bills" 
                ? "bg-white text-emerald-800 shadow-2xs" 
                : "text-neutral-500 hover:text-gray-900"}`}
          >
            {userRole === "Warga" ? "Tagihan Saya" : "Semua Tagihan Warga"}
          </button>
          
          {isTreasurerOrRT && (
            <button
              id="tab-debtors"
              onClick={() => setActiveTab("debtors")}
              className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-md text-xs font-bold transition-all
                ${activeTab === "debtors" 
                  ? "bg-white text-emerald-800 shadow-2xs" 
                  : "text-neutral-500 hover:text-gray-900"}`}
            >
              Daftar Tunggakan
            </button>
          )}
        </div>

        {/* Generate Tagihan Button */}
        {isTreasurerOrRT && (
          <button
            id="generate-bills-btn"
            onClick={() => setIsGenerateOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 transition-colors shadow-2xs cursor-pointer w-full sm:w-auto justify-center"
          >
            <Plus className="h-4 w-4" /> Terbitkan Tagihan Bulanan
          </button>
        )}

      </div>

      {/* MAIN BILLS TAB SCREEN */}
      {activeTab === "bills" && (
        <div className="bg-white border border-neutral-100 rounded-xl shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-150 text-[10px] uppercase font-bold tracking-wider text-neutral-500">
                  <th className="px-5 py-3">Nama Warga</th>
                  <th className="px-5 py-3">Kategori Iuran</th>
                  <th className="px-5 py-3">Periode</th>
                  <th className="px-5 py-3">Tagihan</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-xs text-gray-700">
                {filteredBills.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-neutral-400">
                      Tidak ada rekaman tagihan atau iuran yang tersedia.
                    </td>
                  </tr>
                ) : (
                  filteredBills.map((bill) => {
                    const warga = getWargaDetails(bill.warga_id);
                    const iuran = getIuranDetails(bill.iuran_id);

                    return (
                      <tr key={bill.id} className="hover:bg-neutral-50/50 transition-colors">
                        <td className="px-5 py-4">
                          <div>
                            <p className="font-bold text-gray-950 font-sans">{warga.nama}</p>
                            <span className="text-[9px] text-neutral-405 font-mono">No. KK: {warga.noKk}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 font-semibold text-emerald-850">Iuran {iuran.nama}</td>
                        <td className="px-5 py-4 text-neutral-550 font-medium">{iuran.bulan} {iuran.tahun}</td>
                        <td className="px-5 py-4 font-mono font-bold text-gray-900">
                          Rp. {iuran.nominal?.toLocaleString("id-ID")}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide
                            ${bill.status === "Lunas" ? "bg-emerald-55 text-emerald-800" : ""}
                            ${bill.status === "Menunggu Verifikasi" ? "bg-amber-50 text-amber-800 border border-amber-250 animate-pulse" : ""}
                            ${bill.status === "Belum Bayar" ? "bg-rose-50 text-rose-800 border border-rose-200" : ""}`}
                          >
                            {bill.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          {bill.status === "Belum Bayar" && userRole === "Warga" && (
                            <button
                              id={`pay-btn-${bill.id}`}
                              onClick={() => handlePayTrigger(bill.id)}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-bold transition-all inline-flex items-center gap-1 shadow-2xs"
                            >
                              <Upload className="h-3 w-3" /> Upload Bukti
                            </button>
                          )}

                          {bill.status === "Menunggu Verifikasi" && isTreasurerOrRT && (
                            <div className="inline-flex gap-1 justify-end">
                              <button
                                id={`verify-ok-${bill.id}`}
                                onClick={() => onVerifyPembayaran(bill.id, "Lunas")}
                                className="px-2.5 py-1 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-300 rounded text-[10px] font-bold inline-flex items-center gap-0.5"
                              >
                                <Check className="h-3 w-3" /> Setujui
                              </button>
                              <button
                                id={`verify-no-${bill.id}`}
                                onClick={() => onVerifyPembayaran(bill.id, "Belum Bayar")}
                                className="px-2.5 py-1 bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-300 rounded text-[10px] font-bold inline-flex items-center gap-0.5"
                              >
                                <X className="h-3 w-3" /> Tolak
                              </button>
                            </div>
                          )}

                          {bill.status === "Lunas" && (
                            <span className="text-[10px] text-emerald-700 font-bold inline-flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-250">
                              <FileCheck className="h-3 w-3" /> Verified (Kas)
                            </span>
                          )}
                          
                          {bill.status === "Belum Bayar" && isTreasurerOrRT && (
                            <span className="text-[10px] text-rose-600 font-bold bg-rose-50/50 px-2 py-0.5 rounded border border-rose-150">
                              Defaulter
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DEBATING DEBTORS SCREEN */}
      {activeTab === "debtors" && isTreasurerOrRT && (
        <div className="bg-white border border-neutral-100 rounded-xl shadow-2xs overflow-hidden p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="font-sans font-bold text-gray-900 text-sm">Daftar Tunggakan Bulanan RT 01</h4>
              <p className="text-[10px] text-neutral-450 font-medium">Berikut warga yang belum menyelesaikan kewajiban iuran.</p>
            </div>
            <span className="text-xs bg-rose-100 text-rose-800 font-bold px-2.5 py-1 rounded-full border border-rose-200">
              Menunggak: {filteredBills.filter(b => b.status === "Belum Bayar").length} Tagihan
            </span>
          </div>

          <div className="divide-y divide-neutral-100">
            {filteredBills.filter(b => b.status === "Belum Bayar").length === 0 ? (
              <p className="text-xs text-neutral-400 py-6 text-center">Semua warga telah melunasi seluruh iuran dwi-sasi.</p>
            ) : (
              filteredBills.filter(b => b.status === "Belum Bayar").map((bill) => {
                const warga = getWargaDetails(bill.warga_id);
                const iuran = getIuranDetails(bill.iuran_id);
                return (
                  <div key={bill.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-gray-950 font-sans">{warga.nama}</p>
                      <p className="text-[10px] text-neutral-500">HP: {warga.noKk} • Iuran: {iuran.nama} ({iuran.bulan} {iuran.tahun})</p>
                    </div>
                    <span className="font-bold font-mono text-rose-650 text-sm">
                      Rp. {iuran.nominal?.toLocaleString("id-ID")}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TERBITKAN TAGIHAN FORM MODAL */}
      {isGenerateOpen && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-neutral-100 max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-150 bg-neutral-50 flex justify-between items-center">
              <span className="font-bold text-sm text-gray-950 font-sans">Terbitkan Tagihan Bulanan Baru</span>
              <button onClick={() => setIsGenerateOpen(false)} className="text-neutral-450 hover:text-gray-950">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleGenerateSubmit} className="p-6 space-y-4">
              
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Kategori Pembayaran
                </label>
                <select
                  value={namaIuran}
                  onChange={(e) => setNamaIuran(e.target.value as any)}
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-hidden"
                >
                  <option value="Kebersihan">Kebersihan (Sampah)</option>
                  <option value="Keamanan">Keamanan (Pos Satpam Komplek)</option>
                  <option value="Sosial">Sosial (Dana Melayat / Sakit)</option>
                  <option value="Pembangunan">Pembangunan (Infrastruktur Jalan)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Keterangan / Deskripsi
                </label>
                <input
                  type="text"
                  required
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Mis: Iuran satpam bulanan untuk komplek Jalan Mawar"
                  className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                    Bulan
                  </label>
                  <select
                    value={bulan}
                    onChange={(e) => setBulan(e.target.value)}
                    className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-hidden"
                  >
                    {["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"].map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                    Tahun
                  </label>
                  <select
                    value={tahun}
                    onChange={(e) => setTahun(e.target.value)}
                    className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-hidden"
                  >
                    <option value="2026">2026</option>
                    <option value="2027">2027</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Nominal Pembayaran (Keamanan / Kebersihan)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs text-neutral-500 font-bold">Rp.</span>
                  <input
                    type="number"
                    required
                    value={nominal}
                    onChange={(e) => setNominal(Number(e.target.value))}
                    className="w-full pl-10 pr-3 py-2 border border-neutral-200 rounded-lg text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="bg-amber-50 rounded-xl p-3 border border-amber-200/50 text-[10px] text-amber-800 leading-relaxed">
                *Menekan tombol "Terbitkan" otomatis akan menyebarkan satu tagihan pending Lunas baru ke masing-masing Warga aktif di database, beserta notifikasinya!
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-neutral-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsGenerateOpen(false)}
                  className="px-4 py-2 border border-neutral-200 text-neutral-600 rounded-lg text-xs font-bold hover:bg-neutral-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 shadow-sm cursor-pointer"
                >
                  Terbitkan Sekarang
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* UPLOAD TRANSER PROOF MODAL */}
      {isPayOpen && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-neutral-100 max-w-sm w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-150 bg-neutral-50 flex justify-between items-center">
              <span className="font-bold text-sm text-gray-950 font-sans">Kirim Bukti Pembayaran</span>
              <button onClick={() => setIsPayOpen(false)} className="text-neutral-450 hover:text-gray-950">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="p-6 space-y-4">
              
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Silakan Transfer ke Rekening RT berikut:
                </label>
                <div className="bg-neutral-50 rounded-lg p-3.5 border border-dashed border-neutral-200 text-xs font-mono">
                  <p className="font-bold text-neutral-800">Bank Mandiri RT 01</p>
                  <p className="text-emerald-800 text-sm font-bold tracking-widest mt-1">131-00-1122334-4</p>
                  <p className="text-[10px] text-neutral-500 mt-1">a.n. RT 01 RW 03 KEL TAMANSARI</p>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-450 block mb-1">
                  Ambil Foto / Upload Bukti Transfer Bank
                </label>
                <div className="border-2 border-dashed border-neutral-200 hover:border-emerald-500 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors bg-neutral-50/50">
                  <Upload className="h-8 w-8 text-neutral-420 mb-2" />
                  <span className="text-xs text-neutral-600 font-bold">Bukti_Transfer_Juni.png</span>
                  <span className="text-[10px] text-neutral-450 block mt-1">(Unggahan foto simulasi sudah disiapkan)</span>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setIsPayOpen(false)}
                  className="px-4 py-2 border border-neutral-200 text-neutral-600 rounded-lg text-xs font-bold hover:bg-neutral-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 shadow-sm cursor-pointer"
                >
                  Kirim Bukti Pembayaran
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
