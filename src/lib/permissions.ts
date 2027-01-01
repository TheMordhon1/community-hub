export type ActionPermissionKey =
  | "announcements.manage"
  | "events.manage"
  | "competitions.manage"
  | "finance.manage"
  | "payments.view_all"
  | "payments.verify"
  | "payments.upload_other"
  | "payments.manage"
  | "payments.export"
  | "payments.reminder"
  | "complaints.manage"
  | "polls.manage"
  | "houses.manage"
  | "residents.manage"
  | "inventory.manage"
  | "rab.manage"
  | "schedules.manage"
  | "stores.manage"
  | "contacts.manage"
  | "gamification.manage"
  | "titles.manage"
  | "access.manage";

export interface ActionPermissionDefinition {
  key: ActionPermissionKey;
  label: string;
  description: string;
  group: string;
}

export const ACTION_PERMISSIONS: readonly ActionPermissionDefinition[] = [
  {
    key: "finance.manage",
    label: "Kelola Keuangan",
    description: "Tambah, ubah, hapus catatan kas & kategori keuangan",
    group: "Keuangan & Iuran",
  },
  {
    key: "payments.view_all",
    label: "Lihat Semua Iuran (IPL)",
    description: "Melihat daftar dan pencarian pembayaran iuran seluruh rumah",
    group: "Keuangan & Iuran",
  },
  {
    key: "payments.verify",
    label: "Verifikasi / Tolak Iuran",
    description: "Menyetujui atau menolak bukti pembayaran IPL yang masuk",
    group: "Keuangan & Iuran",
  },
  {
    key: "payments.upload_other",
    label: "Upload Iuran Rumah Lain",
    description: "Mengunggah bukti pembayaran IPL atas nama rumah warga lain",
    group: "Keuangan & Iuran",
  },
  {
    key: "payments.manage",
    label: "Edit & Hapus Iuran Pending",
    description: "Mengubah atau menghapus pembayaran IPL warga yang masih pending",
    group: "Keuangan & Iuran",
  },
  {
    key: "payments.export",
    label: "Export Laporan Iuran",
    description: "Mengunduh laporan pembayaran IPL dalam format PDF dan Excel",
    group: "Keuangan & Iuran",
  },
  {
    key: "payments.reminder",
    label: "Pengingat Iuran (WhatsApp)",
    description: "Membuat, menyalin, dan membagikan template pengingat iuran",
    group: "Keuangan & Iuran",
  },
  {
    key: "rab.manage",
    label: "Kelola RAB",
    description: "Buat, ubah, dan hapus Rencana Anggaran Biaya",
    group: "Keuangan & Iuran",
  },
  {
    key: "announcements.manage",
    label: "Kelola Pengumuman",
    description: "Buat, publikasikan, edit draft, dan atur kategori pengumuman",
    group: "Informasi & Kegiatan",
  },
  {
    key: "events.manage",
    label: "Kelola Acara",
    description: "Buat, ubah, hapus acara dan kelola pembayaran acara",
    group: "Informasi & Kegiatan",
  },
  {
    key: "competitions.manage",
    label: "Kelola Lomba & Pertandingan",
    description: "Kelola kompetisi, tim, jadwal tanding, dan skor langsung",
    group: "Informasi & Kegiatan",
  },
  {
    key: "schedules.manage",
    label: "Kelola Jadwal",
    description: "Buat, ubah, dan hapus jadwal kegiatan lingkungan",
    group: "Informasi & Kegiatan",
  },
  {
    key: "polls.manage",
    label: "Kelola Polling",
    description: "Buat, tutup, dan hapus polling warga",
    group: "Interaksi Warga",
  },
  {
    key: "complaints.manage",
    label: "Kelola Pengaduan",
    description: "Lihat seluruh pengaduan warga dan perbarui status/tanggapan",
    group: "Interaksi Warga",
  },
  {
    key: "stores.manage",
    label: "Moderasi Toko Warga",
    description: "Setujui/tolak pengajuan toko dan kelola toko warga",
    group: "Interaksi Warga",
  },
  {
    key: "gamification.manage",
    label: "Kelola Gamifikasi & Hadiah",
    description: "Atur aturan poin, katalog hadiah, dan penukaran poin",
    group: "Interaksi Warga",
  },
  {
    key: "houses.manage",
    label: "Kelola Rumah & Peta",
    description: "Kelola data rumah, status hunian, dan peta blok",
    group: "Data & Aset",
  },
  {
    key: "residents.manage",
    label: "Kelola Data Warga",
    description: "Kelola daftar penghuni dan anggota rumah",
    group: "Data & Aset",
  },
  {
    key: "inventory.manage",
    label: "Kelola Inventaris",
    description: "Kelola barang inventaris dan persetujuan peminjaman",
    group: "Data & Aset",
  },
  {
    key: "contacts.manage",
    label: "Kelola Kontak Penting",
    description: "Tambah, ubah, dan hapus daftar kontak penting",
    group: "Data & Aset",
  },
  {
    key: "titles.manage",
    label: "Kelola Jabatan Pengurus",
    description: "Buat, ubah, dan hapus daftar jabatan pengurus paguyuban",
    group: "Kepengurusan & Akses",
  },
  {
    key: "access.manage",
    label: "Kelola Hak Akses",
    description: "Atur delegasi menu dan aksi modul per jabatan atau pengguna",
    group: "Kepengurusan & Akses",
  },
] as const;

export const ADMIN_ONLY_MENU_URLS = new Set<string>(["/admin/access"]);

export const CORE_TITLE_NAMES = new Set<string>([
  "ketua",
  "wakil_ketua",
  "bendahara",
  "sekretaris",
]);

export function isCoreTitle(title: string | null | undefined): boolean {
  return !!title && CORE_TITLE_NAMES.has(title);
}

export function isLeadershipTitle(title: string | null | undefined): boolean {
  return title === "ketua" || title === "wakil_ketua";
}

export function hasActionPermission(
  isAdmin: boolean,
  actionKeys: readonly string[],
  action: ActionPermissionKey,
): boolean {
  return isAdmin || actionKeys.includes(action);
}

export function hasMenuPermission(
  isAdmin: boolean,
  menuIds: readonly string[],
  menuId: string,
): boolean {
  return isAdmin || menuIds.includes(menuId);
}

export function filterAccessibleMenus<T extends { id: string; url: string }>(
  menus: readonly T[] | undefined,
  isAdmin: boolean,
  menuIds: readonly string[],
  extraAllowedUrls: ReadonlySet<string> = new Set(),
): T[] {
  if (!menus || menus.length === 0) return [];
  if (isAdmin) return [...menus];
  const allowed = new Set(menuIds);
  return menus.filter((menu) => {
    if (extraAllowedUrls.has(menu.url)) return true;
    return !ADMIN_ONLY_MENU_URLS.has(menu.url) && allowed.has(menu.id);
  });
}
