import fs from "fs";
import path from "path";
import crypto from "crypto";
import { DatabaseState, User, Warga, Keluarga, Iuran, PembayaranIuran, KasMasuk, KasKeluar, Surat, Pengaduan, Pengumuman, Agenda, Polling, PollingVote, Notifikasi, AuditLog } from "../types";

const DB_FILE = path.join(process.cwd(), "database-rt.json");

function generateUUID(): string {
  return crypto.randomUUID();
}

function getInitialState(): DatabaseState {
  const users: User[] = [
    { id: "u-rt", username: "ketuart", email: "rt@rtdigital.com", role: "Ketua RT", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "u-sek", username: "sekretaris", email: "sekretaris@rtdigital.com", role: "Sekretaris", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "u-ben", username: "bendahara", email: "bendahara@rtdigital.com", role: "Bendahara", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "u-w1", username: "budisantoso", email: "budi@gmail.com", role: "Warga", wargaId: "w-1", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "u-w2", username: "anilestari", email: "ani@gmail.com", role: "Warga", wargaId: "w-2", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  ];

  const keluarga: Keluarga[] = [
    { id: "kk-1", nomor_kk: "3273012345670001", kepala_keluarga: "Budi Santoso", alamat: "Jl. Mawar No. 12", jumlah_anggota: 4, status_rumah: "Milik Sendiri", kepemilikan_rumah: "Pribadi", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "kk-2", nomor_kk: "3273012345670002", kepala_keluarga: "Joko Susilo", alamat: "Jl. Mawar No. 14", jumlah_anggota: 3, status_rumah: "Milik Sendiri", kepemilikan_rumah: "Pribadi", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "kk-3", nomor_kk: "3273012345670003", kepala_keluarga: "Hendra Wijaya", alamat: "Jl. Melati No. 5", jumlah_anggota: 2, status_rumah: "Sewa", kepemilikan_rumah: "Kontrak/Sewa", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  ];

  const warga: Warga[] = [
    { id: "w-1", nik: "3273011111110001", nomor_kk: "3273012345670001", nama_lengkap: "Budi Santoso", jenis_kelamin: "Laki-laki", tempat_lahir: "Bandung", tanggal_lahir: "1980-05-12", agama: "Islam", status_pernikahan: "Kawin", pekerjaan: "Karyawan Swasta", nomor_hp: "081234567890", alamat: "Jl. Mawar No. 12", status_warga: "Tetap", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "w-2", nik: "3273012222220002", nomor_kk: "3273012345670001", nama_lengkap: "Ani Lestari", jenis_kelamin: "Perempuan", tempat_lahir: "Surabaya", tanggal_lahir: "1983-08-22", agama: "Islam", status_pernikahan: "Kawin", pekerjaan: "Ibu Rumah Tangga", nomor_hp: "081298765432", alamat: "Jl. Mawar No. 12", status_warga: "Tetap", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "w-3", nik: "3273013333330003", nomor_kk: "3273012345670002", nama_lengkap: "Joko Susilo", jenis_kelamin: "Laki-laki", tempat_lahir: "Jakarta", tanggal_lahir: "1975-11-30", agama: "Kriten Protestan", status_pernikahan: "Kawin", pekerjaan: "Pegawai Negeri Sipil", nomor_hp: "08561234567", alamat: "Jl. Mawar No. 14", status_warga: "Tetap", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "w-4", nik: "3273014444440004", nomor_kk: "3273012345670003", nama_lengkap: "Hendra Wijaya", jenis_kelamin: "Laki-laki", tempat_lahir: "Semarang", tanggal_lahir: "1992-01-15", agama: "Katolik", status_pernikahan: "Belum Kawin", pekerjaan: "Wiraswasta", nomor_hp: "089988776655", alamat: "Jl. Melati No. 5", status_warga: "Kontrak", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  ];

  const iuran: Iuran[] = [
    { id: "i-1", nama_iuran: "Kebersihan", deskripsi: "Iuran penanganan sampah bulanan", nominal: 25000, bulan: "Juni", tahun: "2026", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "i-2", nama_iuran: "Keamanan", deskripsi: "Iuran satpam komplek RT", nominal: 35000, bulan: "Juni", tahun: "2026", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "i-3", nama_iuran: "Sosial", deskripsi: "Iuran dana kas sosial warga melayat/sakit", nominal: 10000, bulan: "Juni", tahun: "2026", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "i-4", nama_iuran: "Kebersihan", deskripsi: "Iuran penanganan sampah bulanan", nominal: 25000, bulan: "Mei", tahun: "2026", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "i-5", nama_iuran: "Keamanan", deskripsi: "Iuran satpam komplek RT", nominal: 35000, bulan: "Mei", tahun: "2026", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  ];

  const pembayaran_iuran: PembayaranIuran[] = [
    // Budi Santoso (w-1) - Lunas iuran Mei
    { id: "p-1", iuran_id: "i-4", warga_id: "w-1", nominal_bayar: 25000, tanggal_bayar: "2026-05-02T08:00:00Z", bukti_transfer: "MOCK_BUKTI_TRANSFER", status: "Lunas", verified_at: "2026-05-02T10:00:00Z", verified_by: "bendahara", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "p-2", iuran_id: "i-5", warga_id: "w-1", nominal_bayar: 35000, tanggal_bayar: "2026-05-02T08:00:00Z", bukti_transfer: "MOCK_BUKTI_TRANSFER", status: "Lunas", verified_at: "2026-05-02T10:00:00Z", verified_by: "bendahara", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    
    // Ani Lestari (w-2) - Lunas iuran Mei
    { id: "p-3", iuran_id: "i-4", warga_id: "w-2", nominal_bayar: 25000, tanggal_bayar: "2026-05-03T09:00:00Z", bukti_transfer: "MOCK_BUKTI_TRANSFER", status: "Lunas", verified_at: "2026-05-03T11:00:00Z", verified_by: "bendahara", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    
    // Budi Santoso (w-1) - Menunggu Verifikasi iuran Juni
    { id: "p-4", iuran_id: "i-1", warga_id: "w-1", nominal_bayar: 25000, tanggal_bayar: "2026-06-05T14:20:00Z", bukti_transfer: "MOCK_BUKTI_TRANSFER_JUNI", status: "Menunggu Verifikasi", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    
    // Hendra Wijaya (w-4) - Belum Bayar
    { id: "p-5", iuran_id: "i-1", warga_id: "w-4", nominal_bayar: 0, status: "Belum Bayar", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "p-6", iuran_id: "i-2", warga_id: "w-4", nominal_bayar: 0, status: "Belum Bayar", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  ];

  const kas_masuk: KasMasuk[] = [
    { id: "km-1", sumber: "Iuran", nominal: 85000, tanggal: "2026-05-15", keterangan: "Setor iuran sampah dan keamanan Mei", is_deleted: false, createdAt: new Date().toISOString() },
    { id: "km-2", sumber: "Donasi", nominal: 500000, tanggal: "2026-05-20", keterangan: "Donasi pembangunan gapura dari Pak Handoko", is_deleted: false, createdAt: new Date().toISOString() },
    { id: "km-3", sumber: "Bantuan", nominal: 1000000, tanggal: "2026-06-01", keterangan: "Dana bantuan operasional Kelurahan", is_deleted: false, createdAt: new Date().toISOString() },
  ];

  const kas_keluar: KasKeluar[] = [
    { id: "kk-out1", peruntukan: "Kebersihan", nominal: 150000, tanggal: "2026-05-25", keterangan: "Upah petugas pengangkut sampah RT", is_deleted: false, createdAt: new Date().toISOString() },
    { id: "kk-out2", peruntukan: "Perbaikan", nominal: 350000, tanggal: "2026-05-28", keterangan: "Pembelian semen dan cat gapura utama", is_deleted: false, createdAt: new Date().toISOString() },
  ];

  const surat: Surat[] = [
    { id: "s-1", nomor_surat: "015/RT01/VI/2026", nama_pemohon: "Budi Santoso", nik: "3273011111110001", jenis_surat: "Surat Pengantar", keperluan: "Pelaksanaan pengurusan KTP Baru di Kelurahan", tanggal: "2026-06-02", status: "Disetujui Ketua RT", file_pdf: "MOCK_PDF_CONTENT_BASE64", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "s-2", nomor_surat: "016/RT01/VI/2026", nama_pemohon: "Hendra Wijaya", nik: "3273014444440004", jenis_surat: "Surat Domisili", keperluan: "Keterangan domisili tinggal untuk lamaran pekerjaan", tanggal: "2026-06-05", status: "Diajukan", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  ];

  const pengaduan: Pengaduan[] = [
    { id: "pg-1", judul: "Penumpukan Sampah di Ujung Blok A", deskripsi: "Sampah komplek belum diangkut petugas selama 3 hari berturut-turut, bau menyengat mengganggu pejalan kaki.", tanggal: "2026-06-04", pelapor: "Ani Lestari", kategori: "Kebersihan", status: "Diproses", komentar: "Iya bu, petugas gerobak sedang sakit, hari ini dicarikan pengganti darurat.", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: "pg-2", judul: "Lampu Penerangan Jalan Mati", deskripsi: "Lampu dekat pos ronda RT mati total dari kemarin malam, area sekitar menjadi gelap rawan kriminalitas.", tanggal: "2026-06-06", pelapor: "Budi Santoso", kategori: "Keamanan", status: "Baru", is_deleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  ];

  const pengumuman: Pengumuman[] = [
    { id: "pnm-1", judul: "Kerja Bakti Akbar Bersihkan Saluran Air", isi: "Dihimbau kepada seluruh bapak-bapak dan pemuda RT 01 untuk hadir dalam kerja bakti akbar pada hari Minggu, 14 Juni 2026 pukul 07.00 WIB s/d selesai. Mohon membawa peralatan masing-masing.", tanggal_publikasi: "2026-06-07", status: "Aktif", is_deleted: false, createdAt: new Date().toISOString() },
    { id: "pnm-2", judul: "Pemberlakuan Jam Malam Pengunjung Komplek", isi: "Mulai Juni 2026 ini, tamu asing wajib melapor ke petugas Pos Satpam RT jika bertamu lebih dari jam 22.00 WIB untuk menjaga kondusifitas lingkungan.", tanggal_publikasi: "2026-05-28", status: "Aktif", is_deleted: false, createdAt: new Date().toISOString() },
  ];

  const agenda: Agenda[] = [
    { id: "ag-1", nama_kegiatan: "Kerja Bakti Bersama", deskripsi: "Membersihkan selokan dan sisa tebangan dahan pohon di jalan utama.", lokasi: "Lingkungan RT 01", tanggal: "2026-06-14", jam: "07:00", penanggung_jawab: "Sekretaris RT", is_deleted: false, createdAt: new Date().toISOString() },
    { id: "ag-2", nama_kegiatan: "Posyandu Balita & Lansia Bulanan", deskripsi: "Pemeriksaan tumbuh kembang anak, imunisasi, dan cek kesehatan lansia.", lokasi: "Balai RW 03", tanggal: "2026-06-20", jam: "08:30", penanggung_jawab: "Ibu PKK RT", is_deleted: false, createdAt: new Date().toISOString() },
  ];

  const polling: Polling[] = [
    { id: "pl-1", judul: "Setuju Pengadaan Paving Block Jalan Melati?", deskripsi: "Pembangunan paving block di Jalan Melati sepanjang 200 meter dengan perkiraan subsidi kas RT 50% dan swadaya warga 50%.", pilihan_jawaban: ["Sangat Setuju", "Setuju", "Ada Keberatan", "Tidak Setuju"], tanggal_mulai: "2026-06-01", tanggal_selesai: "2026-06-15", status: "Aktif", is_deleted: false, createdAt: new Date().toISOString() },
  ];

  const polling_votes: PollingVote[] = [
    { id: "pv-1", polling_id: "pl-1", user_id: "u-w1", pilihan: "Sangat Setuju", createdAt: new Date().toISOString() },
    { id: "pv-2", polling_id: "pl-1", user_id: "u-w2", pilihan: "Setuju", createdAt: new Date().toISOString() },
  ];

  const notifikasi: Notifikasi[] = [
    { id: "n-1", user_id: "all", judul: "Tagihan Iuran Baru", pesan: "Tagihan iuran Bulan Juni 2026 telah diterbitkan. Tolong lakukan pembayaran tepat waktu.", status: "Belum Dibaca", createdAt: new Date().toISOString() },
    { id: "n-2", user_id: "u-w1", judul: "Permohonan Surat Diajukan", pesan: "Surat Pengantar anda berhasil diajukan dan sedang menunggu verifikasi.", status: "Dibaca", createdAt: new Date().toISOString() },
  ];

  const audit_logs: AuditLog[] = [
    { id: "al-1", user: "system", aksi: "INITIALIZE", deskripsi: "Database RT digital diinisialisasi sukses.", createdAt: new Date().toISOString() },
    { id: "al-2", user: "bendahara", aksi: "KAS_MASUK", deskripsi: "Mencatat kas masuk bantuan kelurahan Rp. 1.000.000.", createdAt: new Date().toISOString() },
  ];

  return {
    users,
    warga,
    keluarga,
    iuran,
    pembayaran_iuran,
    kas_masuk,
    kas_keluar,
    surat,
    pengaduan,
    pengumuman,
    agenda,
    polling,
    polling_votes,
    notifikasi,
    audit_logs,
  };
}

export class DBStore {
  private data: DatabaseState;

  constructor() {
    this.data = getInitialState();
    this.load();
  }

  private load(): void {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, "utf-8");
        const parsed = JSON.parse(fileContent);
        // Clean merge with fallback arrays to prevent crashes on schema extensions
        this.data = {
          users: parsed.users || [],
          warga: parsed.warga || [],
          keluarga: parsed.keluarga || [],
          iuran: parsed.iuran || [],
          pembayaran_iuran: parsed.pembayaran_iuran || [],
          kas_masuk: parsed.kas_masuk || [],
          kas_keluar: parsed.kas_keluar || [],
          surat: parsed.surat || [],
          pengaduan: parsed.pengaduan || [],
          pengumuman: parsed.pengumuman || [],
          agenda: parsed.agenda || [],
          polling: parsed.polling || [],
          polling_votes: parsed.polling_votes || [],
          notifikasi: parsed.notifikasi || [],
          audit_logs: parsed.audit_logs || [],
        };
      } else {
        this.save();
      }
    } catch (e) {
      console.warn("Could not read database file, initializing standard mock", e);
      this.save();
    }
  }

  private save(): void {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (e) {
      console.error("Failed to persist database file to disk", e);
    }
  }

  // AUDIT LOG HELPER
  public log(user: string, action: string, desc: string) {
    const logItem: AuditLog = {
      id: generateUUID(),
      user,
      aksi: action,
      deskripsi: desc,
      createdAt: new Date().toISOString(),
    };
    this.data.audit_logs.unshift(logItem);
    this.save();
  }

  // --- USERS ---
  public getUsers(): User[] {
    return this.data.users;
  }

  public findUserById(id: string): User | undefined {
    return this.data.users.find(u => u.id === id);
  }

  public findUserByUsername(username: string): User | undefined {
    return this.data.users.find(u => u.username.toLowerCase() === username.toLowerCase());
  }

  public addUser(user: Omit<User, "id" | "createdAt" | "updatedAt">): User {
    const newUser: User = {
      ...user,
      id: generateUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  // --- WARGA ---
  public getWarga(): Warga[] {
    return this.data.warga.filter(w => !w.is_deleted);
  }

  public findWargaById(id: string): Warga | undefined {
    return this.data.warga.find(w => w.id === id && !w.is_deleted);
  }

  public addWarga(w: Omit<Warga, "id" | "is_deleted" | "createdAt" | "updatedAt">): Warga {
    const newWarga: Warga = {
      ...w,
      id: "w-" + generateUUID().slice(0, 8),
      is_deleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.data.warga.push(newWarga);
    
    // Automatically update Keluarga count
    const fam = this.data.keluarga.find(k => k.nomor_kk === w.nomor_kk && !k.is_deleted);
    if (fam) {
      fam.jumlah_anggota += 1;
      fam.updatedAt = new Date().toISOString();
    }

    this.save();
    return newWarga;
  }

  public updateWarga(id: string, updates: Partial<Warga>): Warga | undefined {
    const idx = this.data.warga.findIndex(w => w.id === id && !w.is_deleted);
    if (idx === -1) return undefined;
    
    const oKK = this.data.warga[idx].nomor_kk;
    const current = this.data.warga[idx];
    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    
    this.data.warga[idx] = updated;

    // If KK is updated, recalculate counts
    if (updates.nomor_kk && updates.nomor_kk !== oKK) {
      const oldKK = this.data.keluarga.find(k => k.nomor_kk === oKK && !k.is_deleted);
      if (oldKK) oldKK.jumlah_anggota = Math.max(0, oldKK.jumlah_anggota - 1);

      const newKK = this.data.keluarga.find(k => k.nomor_kk === updates.nomor_kk && !k.is_deleted);
      if (newKK) newKK.jumlah_anggota += 1;
    }

    this.save();
    return updated;
  }

  public deleteWarga(id: string): boolean {
    const wargaItem = this.data.warga.find(w => w.id === id && !w.is_deleted);
    if (!wargaItem) return false;
    wargaItem.is_deleted = true;
    wargaItem.updatedAt = new Date().toISOString();

    // Deduct count from KK
    const fam = this.data.keluarga.find(k => k.nomor_kk === wargaItem.nomor_kk && !k.is_deleted);
    if (fam) {
      fam.jumlah_anggota = Math.max(0, fam.jumlah_anggota - 1);
      fam.updatedAt = new Date().toISOString();
    }

    this.save();
    return true;
  }

  // --- KELUARGA ---
  public getKeluarga(): Keluarga[] {
    return this.data.keluarga.filter(k => !k.is_deleted);
  }

  public findKeluargaById(id: string): Keluarga | undefined {
    return this.data.keluarga.find(k => k.id === id && !k.is_deleted);
  }

  public addKeluarga(k: Omit<Keluarga, "id" | "is_deleted" | "createdAt" | "updatedAt">): Keluarga {
    const newK: Keluarga = {
      ...k,
      id: "kk-" + generateUUID().slice(0, 8),
      is_deleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.data.keluarga.push(newK);
    this.save();
    return newK;
  }

  public updateKeluarga(id: string, updates: Partial<Keluarga>): Keluarga | undefined {
    const idx = this.data.keluarga.findIndex(k => k.id === id && !k.is_deleted);
    if (idx === -1) return undefined;
    const current = this.data.keluarga[idx];
    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.data.keluarga[idx] = updated;
    this.save();
    return updated;
  }

  public deleteKeluarga(id: string): boolean {
    const fam = this.data.keluarga.find(k => k.id === id && !k.is_deleted);
    if (!fam) return false;
    fam.is_deleted = true;
    fam.updatedAt = new Date().toISOString();
    this.save();
    return true;
  }

  // --- IURAN & BILLS ---
  public getIuran(): Iuran[] {
    return this.data.iuran;
  }

  public addIuran(i: Omit<Iuran, "id" | "createdAt" | "updatedAt">): Iuran {
    const newIuran: Iuran = {
      ...i,
      id: "i-" + generateUUID().slice(0, 8),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.data.iuran.push(newIuran);

    // Auto-generate bills for ALL existing citizens (Warga)
    const activeWarga = this.getWarga();
    activeWarga.forEach(w => {
      this.data.pembayaran_iuran.push({
        id: "p-" + generateUUID().slice(0, 8),
        iuran_id: newIuran.id,
        warga_id: w.id,
        nominal_bayar: 0,
        status: "Belum Bayar",
        is_deleted: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    });

    this.save();
    return newIuran;
  }

  public getPembayaranIuran(): PembayaranIuran[] {
    return this.data.pembayaran_iuran.filter(p => !p.is_deleted);
  }

  public findPembayaranById(id: string): PembayaranIuran | undefined {
    return this.data.pembayaran_iuran.find(p => p.id === id && !p.is_deleted);
  }

  public uploadBuktiTransfer(id: string, buktiBase64: string): PembayaranIuran | undefined {
    const index = this.data.pembayaran_iuran.findIndex(p => p.id === id && !p.is_deleted);
    if (index === -1) return undefined;
    
    const bill = this.data.pembayaran_iuran[index];
    const iuranDetail = this.data.iuran.find(ir => ir.id === bill.iuran_id);
    const nominal = iuranDetail ? iuranDetail.nominal : 0;

    const updated = {
      ...bill,
      bukti_transfer: buktiBase64,
      nominal_bayar: nominal,
      status: "Menunggu Verifikasi" as const,
      tanggal_bayar: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    this.data.pembayaran_iuran[index] = updated;
    this.save();
    return updated;
  }

  public verifPembayaran(id: string, verifyBy: string, status: "Lunas" | "Belum Bayar"): PembayaranIuran | undefined {
    const index = this.data.pembayaran_iuran.findIndex(p => p.id === id && !p.is_deleted);
    if (index === -1) return undefined;

    const bill = this.data.pembayaran_iuran[index];
    const updated = {
      ...bill,
      status,
      verified_at: status === "Lunas" ? new Date().toISOString() : undefined,
      verified_by: status === "Lunas" ? verifyBy : undefined,
      updatedAt: new Date().toISOString(),
    };

    this.data.pembayaran_iuran[index] = updated;

    if (status === "Lunas") {
      // Create automated Kas Masuk transaction
      const iuranDetail = this.data.iuran.find(ir => ir.id === bill.iuran_id);
      const wargaDetail = this.data.warga.find(wg => wg.id === bill.warga_id);
      const namaWarga = wargaDetail ? wargaDetail.nama_lengkap : "Warga";
      const namaIur = iuranDetail ? `${iuranDetail.nama_iuran} (${iuranDetail.bulan} ${iuranDetail.tahun})` : "Iuran";

      this.addKasMasuk({
        sumber: "Iuran",
        nominal: iuranDetail ? iuranDetail.nominal : 0,
        tanggal: new Date().toISOString().slice(0, 10),
        keterangan: `Pembayaran ${namaIur} oleh ${namaWarga}`,
      });
    }

    this.save();
    return updated;
  }

  // --- KAS MASUK ---
  public getKasMasuk(): KasMasuk[] {
    return this.data.kas_masuk.filter(k => !k.is_deleted);
  }

  public addKasMasuk(km: Omit<KasMasuk, "id" | "is_deleted" | "createdAt">): KasMasuk {
    const item: KasMasuk = {
      ...km,
      id: "km-" + generateUUID().slice(0, 8),
      is_deleted: false,
      createdAt: new Date().toISOString(),
    };
    this.data.kas_masuk.push(item);
    this.save();
    return item;
  }

  public updateKasMasuk(id: string, updates: Partial<KasMasuk>): KasMasuk | undefined {
    const idx = this.data.kas_masuk.findIndex(k => k.id === id && !k.is_deleted);
    if (idx === -1) return undefined;
    const current = this.data.kas_masuk[idx];
    const updated = { ...current, ...updates };
    this.data.kas_masuk[idx] = updated;
    this.save();
    return updated;
  }

  public deleteKasMasuk(id: string): boolean {
    const item = this.data.kas_masuk.find(k => k.id === id && !k.is_deleted);
    if (!item) return false;
    item.is_deleted = true;
    this.save();
    return true;
  }

  // --- KAS KELUAR ---
  public getKasKeluar(): KasKeluar[] {
    return this.data.kas_keluar.filter(k => !k.is_deleted);
  }

  public addKasKeluar(kk: Omit<KasKeluar, "id" | "is_deleted" | "createdAt">): KasKeluar {
    const item: KasKeluar = {
      ...kk,
      id: "kkk-" + generateUUID().slice(0, 8),
      is_deleted: false,
      createdAt: new Date().toISOString(),
    };
    this.data.kas_keluar.push(item);
    this.save();
    return item;
  }

  public updateKasKeluar(id: string, updates: Partial<KasKeluar>): KasKeluar | undefined {
    const idx = this.data.kas_keluar.findIndex(k => k.id === id && !k.is_deleted);
    if (idx === -1) return undefined;
    const current = this.data.kas_keluar[idx];
    const updated = { ...current, ...updates };
    this.data.kas_keluar[idx] = updated;
    this.save();
    return updated;
  }

  public deleteKasKeluar(id: string): boolean {
    const item = this.data.kas_keluar.find(k => k.id === id && !k.is_deleted);
    if (!item) return false;
    item.is_deleted = true;
    this.save();
    return true;
  }

  // --- SURAT ---
  public getSurat(): Surat[] {
    return this.data.surat.filter(s => !s.is_deleted);
  }

  public addSurat(s: Omit<Surat, "id" | "is_deleted" | "createdAt" | "updatedAt">): Surat {
    const num = Math.floor(100 + Math.random() * 900);
    const code = `RT01/` + ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"][new Date().getMonth()] + `/${new Date().getFullYear()}`;
    const newS: Surat = {
      ...s,
      id: "s-" + generateUUID().slice(0, 8),
      nomor_surat: `${num}/${code}`,
      is_deleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.data.surat.push(newS);
    this.save();
    return newS;
  }

  public updateSurat(id: string, updates: Partial<Surat>): Surat | undefined {
    const idx = this.data.surat.findIndex(s => s.id === id && !s.is_deleted);
    if (idx === -1) return undefined;
    const current = this.data.surat[idx];
    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.data.surat[idx] = updated;
    this.save();
    return updated;
  }

  public deleteSurat(id: string): boolean {
    const item = this.data.surat.find(s => s.id === id && !s.is_deleted);
    if (!item) return false;
    item.is_deleted = true;
    item.updatedAt = new Date().toISOString();
    this.save();
    return true;
  }

  // --- PENGADUAN ---
  public getPengaduan(): Pengaduan[] {
    return this.data.pengaduan.filter(p => !p.is_deleted);
  }

  public addPengaduan(p: Omit<Pengaduan, "id" | "is_deleted" | "createdAt" | "updatedAt">): Pengaduan {
    const item: Pengaduan = {
      ...p,
      id: "pg-" + generateUUID().slice(0, 8),
      is_deleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.data.pengaduan.push(item);
    this.save();
    return item;
  }

  public updatePengaduan(id: string, updates: Partial<Pengaduan>): Pengaduan | undefined {
    const idx = this.data.pengaduan.findIndex(p => p.id === id && !p.is_deleted);
    if (idx === -1) return undefined;
    const current = this.data.pengaduan[idx];
    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.data.pengaduan[idx] = updated;
    this.save();
    return updated;
  }

  public deletePengaduan(id: string): boolean {
    const item = this.data.pengaduan.find(p => p.id === id && !p.is_deleted);
    if (!item) return false;
    item.is_deleted = true;
    item.updatedAt = new Date().toISOString();
    this.save();
    return true;
  }

  // --- PENGUMUMAN ---
  public getPengumuman(): Pengumuman[] {
    return this.data.pengumuman.filter(p => !p.is_deleted);
  }

  public addPengumuman(p: Omit<Pengumuman, "id" | "is_deleted" | "createdAt">): Pengumuman {
    const item: Pengumuman = {
      ...p,
      id: "pnm-" + generateUUID().slice(0, 8),
      is_deleted: false,
      createdAt: new Date().toISOString(),
    };
    this.data.pengumuman.push(item);
    this.save();
    return item;
  }

  public updatePengumuman(id: string, updates: Partial<Pengumuman>): Pengumuman | undefined {
    const idx = this.data.pengumuman.findIndex(p => p.id === id && !p.is_deleted);
    if (idx === -1) return undefined;
    const current = this.data.pengumuman[idx];
    const updated = { ...current, ...updates };
    this.data.pengumuman[idx] = updated;
    this.save();
    return updated;
  }

  public deletePengumuman(id: string): boolean {
    const item = this.data.pengumuman.find(p => p.id === id && !p.is_deleted);
    if (!item) return false;
    item.is_deleted = true;
    this.save();
    return true;
  }

  // --- AGENDA ---
  public getAgenda(): Agenda[] {
    return this.data.agenda.filter(a => !a.is_deleted);
  }

  public addAgenda(a: Omit<Agenda, "id" | "is_deleted" | "createdAt">): Agenda {
    const item: Agenda = {
      ...a,
      id: "ag-" + generateUUID().slice(0, 8),
      is_deleted: false,
      createdAt: new Date().toISOString(),
    };
    this.data.agenda.push(item);
    this.save();
    return item;
  }

  public updateAgenda(id: string, updates: Partial<Agenda>): Agenda | undefined {
    const idx = this.data.agenda.findIndex(a => a.id === id && !a.is_deleted);
    if (idx === -1) return undefined;
    const current = this.data.agenda[idx];
    const updated = { ...current, ...updates };
    this.data.agenda[idx] = updated;
    this.save();
    return updated;
  }

  public deleteAgenda(id: string): boolean {
    const item = this.data.agenda.find(a => a.id === id && !a.is_deleted);
    if (!item) return false;
    item.is_deleted = true;
    this.save();
    return true;
  }

  // --- POLLING ---
  public getPolling(): Polling[] {
    return this.data.polling.filter(p => !p.is_deleted);
  }

  public addPolling(p: Omit<Polling, "id" | "is_deleted" | "createdAt">): Polling {
    const item: Polling = {
      ...p,
      id: "pl-" + generateUUID().slice(0, 8),
      is_deleted: false,
      createdAt: new Date().toISOString(),
    };
    this.data.polling.push(item);
    this.save();
    return item;
  }

  public submitVote(pollingId: string, userId: string, choice: string): PollingVote | string {
    // Check if voter already voted
    const existing = this.data.polling_votes.find(v => v.polling_id === pollingId && v.user_id === userId);
    if (existing) {
      return "Anda sudah memberikan suara pada polling ini!";
    }

    const vote: PollingVote = {
      id: "pv-" + generateUUID().slice(0, 8),
      polling_id: pollingId,
      user_id: userId,
      pilihan: choice,
      createdAt: new Date().toISOString(),
    };
    this.data.polling_votes.push(vote);
    this.save();
    return vote;
  }

  public getPollingVotes(pollingId: string): PollingVote[] {
    return this.data.polling_votes.filter(v => v.polling_id === pollingId);
  }

  // --- NOTIFIKASI ---
  public getNotifikasi(userId?: string): Notifikasi[] {
    if (userId) {
      return this.data.notifikasi.filter(n => n.user_id === userId || n.user_id === "all");
    }
    return this.data.notifikasi;
  }

  public addNotifikasi(n: Omit<Notifikasi, "id" | "status" | "createdAt">): Notifikasi {
    const item: Notifikasi = {
      ...n,
      id: "n-" + generateUUID().slice(0, 8),
      status: "Belum Dibaca",
      createdAt: new Date().toISOString(),
    };
    this.data.notifikasi.push(item);
    this.save();
    return item;
  }

  public markNotifAsRead(id: string): boolean {
    const n = this.data.notifikasi.find(not => not.id === id);
    if (!n) return false;
    n.status = "Dibaca";
    this.save();
    return true;
  }

  // --- AUDIT LOGS ---
  public getAuditLogs(): AuditLog[] {
    return this.data.audit_logs;
  }
}

// Global Single Instance
export const db = new DBStore();
