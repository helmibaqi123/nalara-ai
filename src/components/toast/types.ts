export type ToastVariant = "success" | "info" | "warning" | "error";

export type ToastAppearance = "auto" | "light" | "navy";

export type ToastAction = {
  /** Teks tombol aksi di dalam area detail toast. */
  label: string;
  /** Handler saat tombol aksi diklik. */
  onClick: () => unknown;
  /** Tutup toast otomatis setelah diklik (default: `true`). */
  closeOnClick?: boolean;
};

export type ToastOptions = {
  /** ID opsional untuk mencegah duplikasi atau memperbarui toast yang sudah ada. */
  id?: string;
  /** Pesan singkat utama yang tampil saat toast dalam kondisi ringkas. */
  title: string;
  /** Penjelasan tambahan opsional; memunculkan kontrol expand (chevron). */
  description?: string;
  /** Jenis status notifikasi (default: `"info"`). */
  variant?: ToastVariant;
  /**
   * Durasi tampil otomatis dalam milidetik.
   * `null` atau `0` menonaktifkan penutupan otomatis.
   * Default: `success` = 6500ms, `info` = 7000ms, `warning`/`error` = `null`.
   */
  duration?: number | null;
  /** Mengizinkan pengguna menutup toast secara manual (default: `true`). */
  dismissible?: boolean;
  /** Tombol aksi kontekstual opsional; memunculkan kontrol expand (chevron). */
  actions?: ToastAction[];
  /** Kunci opsional untuk mencegah notifikasi duplikat beruntun dalam jendela waktu singkat. */
  dedupeKey?: string;
  /** Tema permukaan toast (`"auto"` menyesuaikan latar di belakang viewport). */
  appearance?: ToastAppearance;
};

export type ToastUpdateOptions = Partial<Omit<ToastOptions, "id">>;

export type ToastRecord = {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  duration: number | null;
  dismissible: boolean;
  actions: ToastAction[];
  dedupeKey: string;
  appearance: ToastAppearance;
  closing: boolean;
  createdAt: number;
  timerResetKey: number;
};

export type ToastApi = {
  show: (options: ToastOptions) => string;
  success: (title: string, options?: Omit<ToastOptions, "title" | "variant">) => string;
  info: (title: string, options?: Omit<ToastOptions, "title" | "variant">) => string;
  warning: (title: string, options?: Omit<ToastOptions, "title" | "variant">) => string;
  error: (title: string, options?: Omit<ToastOptions, "title" | "variant">) => string;
  update: (id: string, options: ToastUpdateOptions) => void;
  dismiss: (id: string) => void;
  clear: () => void;
};
