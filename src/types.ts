/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = "Warga" | "Ketua RT" | "Sekretaris" | "Bendahara";

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  wargaId?: string; // Linked warga record if role is Warga
  createdAt: string;
  updatedAt: string;
}

export interface Warga {
  id: string; // UUID String
  nik: string;
  nomor_kk: string;
  nama_lengkap: string;
  jenis_kelamin: "Laki-laki" | "Perempuan";
  tempat_lahir: string;
  tanggal_lahir: string;
  agama: string;
  status_pernikahan: "Belum Kawin" | "Kawin" | "Cerai Hidup" | "Cerai Mati";
  pekerjaan: string;
  nomor_hp: string;
  alamat: string;
  status_warga: "Tetap" | "Kontrak" | "Sementara";
  foto_profil?: string;
  is_deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Keluarga {
  id: string;
  nomor_kk: string;
  kepala_keluarga: string;
  alamat: string;
  jumlah_anggota: number;
  status_rumah: "Milik Sendiri" | "Sewa" | "Numpang";
  kepemilikan_rumah: "Pribadi" | "Kontrak/Sewa" | "Dinas";
  is_deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Iuran {
  id: string;
  nama_iuran: "Kebersihan" | "Keamanan" | "Sosial" | "Pembangunan";
  deskripsi: string;
  nominal: number;
  bulan: string; // e.g. "Juni"
  tahun: string; // e.g. "2026"
  createdAt: string;
  updatedAt: string;
}

export interface PembayaranIuran {
  id: string;
  iuran_id: string;
  warga_id: string;
  nominal_bayar: number;
  tanggal_bayar?: string;
  bukti_transfer?: string;
  status: "Belum Bayar" | "Menunggu Verifikasi" | "Lunas";
  verified_at?: string;
  verified_by?: string;
  is_deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface KasMasuk {
  id: string;
  sumber: "Iuran" | "Donasi" | "Bantuan" | "Lain-lain";
  nominal: number;
  tanggal: string;
  keterangan: string;
  is_deleted: boolean;
  createdAt: string;
}

export interface KasKeluar {
  id: string;
  peruntukan: "Kebersihan" | "Keamanan" | "Perbaikan" | "Kegiatan" | "Sosial" | "Lain-lain";
  nominal: number;
  tanggal: string;
  keterangan: string;
  is_deleted: boolean;
  createdAt: string;
}

export interface Surat {
  id: string;
  nomor_surat: string;
  nama_pemohon: string;
  nik: string;
  jenis_surat: "Surat Pengantar" | "Surat Domisili" | "Surat Usaha" | "Surat Keterangan Tidak Mampu" | "Surat Pengantar Nikah";
  keperluan: string;
  tanggal: string;
  status: "Draft" | "Diajukan" | "Diverifikasi Sekretaris" | "Disetujui Ketua RT" | "Ditolak";
  file_pdf?: string; // Base64 or mock URL
  is_deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Pengaduan {
  id: string;
  judul: string;
  deskripsi: string;
  foto?: string; // Base64 or mock URL
  tanggal: string;
  pelapor: string; // Nama Pelapor
  kategori: "Kebersihan" | "Keamanan" | "Infrastruktur" | "Sosial";
  status: "Baru" | "Diproses" | "Selesai";
  komentar?: string; // Response comment from RT
  is_deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Pengumuman {
  id: string;
  judul: string;
  isi: string;
  lampiran?: string;
  tanggal_publikasi: string;
  status: "Aktif" | "Draft" | "Arsip";
  is_deleted: boolean;
  createdAt: string;
}

export interface Agenda {
  id: string;
  nama_kegiatan: string;
  deskripsi: string;
  lokasi: string;
  tanggal: string;
  jam: string;
  penanggung_jawab: string;
  is_deleted: boolean;
  createdAt: string;
}

export interface Polling {
  id: string;
  judul: string;
  deskripsi: string;
  pilihan_jawaban: string[]; // Options e.g. ["Ya", "Tidak"] or ["Sewa", "Beli"]
  tanggal_mulai: string;
  tanggal_selesai: string;
  status: "Aktif" | "Selesai" | "Draft";
  is_deleted: boolean;
  createdAt: string;
}

export interface PollingVote {
  id: string;
  polling_id: string;
  user_id: string;
  pilihan: string;
  createdAt: string;
}

export interface Notifikasi {
  id: string;
  user_id: string; // Target user ID or "all"
  judul: string;
  pesan: string;
  status: "Belum Dibaca" | "Dibaca";
  createdAt: string;
}

export interface AuditLog {
  id: string;
  user: string; // username or role
  aksi: string;
  deskripsi: string;
  createdAt: string;
}

// Full State representation (database-rt.json structure)
export interface DatabaseState {
  users: User[];
  warga: Warga[];
  keluarga: Keluarga[];
  iuran: Iuran[];
  pembayaran_iuran: PembayaranIuran[];
  kas_masuk: KasMasuk[];
  kas_keluar: KasKeluar[];
  surat: Surat[];
  pengaduan: Pengaduan[];
  pengumuman: Pengumuman[];
  agenda: Agenda[];
  polling: Polling[];
  polling_votes: PollingVote[];
  notifikasi: Notifikasi[];
  audit_logs: AuditLog[];
}
