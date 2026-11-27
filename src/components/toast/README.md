# Global Toast Notification System (`@/components/toast`)

Sistem notifikasi terpusat untuk seluruh aplikasi Nalara. `ToastProvider` dipasang sekali di `src/app/layout.tsx`, sehingga notifikasi tetap tampil rapi saat berpindah halaman client-side.

## Import

```tsx
import { useToast } from "@/components/toast";
```

## Contoh Penggunaan

### 1. Notifikasi singkat (tutup otomatis 6,5–7 detik)

```tsx
const toast = useToast();

toast.success("Data diri tersimpan.");
toast.info("Sesi dihapus.");
```

### 2. Notifikasi expandable dengan deskripsi dan aksi kontekstual

```tsx
toast.warning("Koneksi kurang stabil.", {
  description: "Perubahan terakhirmu belum tersinkron ke server.",
  actions: [
    {
      label: "Coba lagi",
      onClick: () => retrySync(),
    },
  ],
});
```

> Catatan: varian `warning` dan `error` bersifat persisten secara default (`duration: null`) sampai ditutup manual atau diperbarui.

### 3. Memperbarui proses asinkron dengan `id`

```tsx
const id = toast.info("Menyimpan perubahan...", {
  id: "save-profile",
  duration: null,
  dismissible: false,
});

// Setelah berhasil:
toast.update(id, {
  variant: "success",
  title: "Profil diperbarui.",
  dismissible: true,
  duration: 6500,
});
```

## Aturan Pemakaian

- Gunakan dialog konfirmasi (`DeleteSessionDialog`, `DeleteAccountDialog`) untuk aksi destruktif, bukan toast.
- Jangan menampilkan data sensitif (teks deck, transkrip, email, atau detail error internal) di pesan notifikasi.
- Gunakan bahasa Indonesia yang ringkas dan natural.
