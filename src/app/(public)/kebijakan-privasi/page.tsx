import type { Metadata } from "next";
import Link from "next/link";

import { BrandLogo } from "@/components/support/brand-logo";

export const metadata: Metadata = { title: "Kebijakan Privasi — Nalara" };

// Alamat kontak diatur lewat environment variable agar tidak tersimpan di repo publik.
const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

// Gaya mengikuti desain frontend (logo, kartu putih); teks kebijakan tidak diubah.
function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="flex flex-col gap-3 rounded-[28px] bg-white p-6 leading-relaxed sm:p-8 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2">
      <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">{title}</h2>
      {children}
    </section>
  );
}

export default function KebijakanPrivasiPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-5 py-8 text-ink sm:py-12">
      <BrandLogo />
      <header className="flex flex-col gap-3 py-4">
        <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl">Kebijakan Privasi</h1>
        <p className="text-muted">Nalara · berlaku sejak 27 November 2026 · diperbarui 29 November 2026</p>
        <p className="text-lg">
          Nalara adalah aplikasi latihan presentasi dan tanya jawab untuk pengguna berusia 18 tahun
          atau lebih.
        </p>
      </header>

      <Section title="Data dari akun Google">
        <p>
          Saat kamu masuk dengan Google, kami menerima nama dan alamat email. Keduanya hanya dipakai
          untuk mengenali akunmu dan menampilkan namamu. Data ini disimpan di database kami, tidak
          dikirim ke penyedia AI, tidak dijual, dan tidak dipakai untuk iklan.
        </p>
      </Section>

      <Section title="Data latihan">
        <ul className="list-disc pl-5">
          <li>Catatan persetujuan dan daftar sesi latihan.</li>
          <li>Teks slide dari PDF. File PDF-nya sendiri tidak diunggah.</li>
          <li>Nama latihan: diambil dari judul slide pertama, bisa kamu ubah.</li>
          <li>Rekaman suara presentasi dan jawaban, beserta transkripnya.</li>
          <li>Pertanyaan, skor, bukti penilaian, dan saran.</li>
          <li>Catatan pemakaian (waktu dan jumlah pemanggilan AI, tanpa isi) untuk membatasi kuota.</li>
        </ul>
      </Section>

      <Section title="Pihak yang memproses data">
        <ul className="list-disc pl-5">
          <li>Supabase: menyimpan data (server di Singapura).</li>
          <li>Vercel: menjalankan situs.</li>
          <li>
            Groq: mengubah rekaman suara menjadi teks (server di Amerika Serikat). Menurut ketentuannya,
            data tidak dipakai melatih model tanpa izin.
          </li>
          <li>
            Google Gemini (layanan gratis): menilai teks slide dan transkrip. Google dapat memakai data
            tersebut untuk mengembangkan produknya, dan peninjau manusia dapat membacanya.
          </li>
        </ul>
        <p>Jangan unggah atau ucapkan materi rahasia maupun data pribadi.</p>
      </Section>

      <Section title="Berapa lama disimpan">
        <ul className="list-disc pl-5">
          <li>
            Rekaman suara dihapus segera setelah ditranskripsi. Bila transkripsi gagal, rekaman dihapus otomatis
            paling lambat sekitar dua hari.
          </li>
          <li>Teks slide dihapus setelah laporan dibuat; nama latihan tetap disimpan.</li>
          <li>
            Latihan yang berhenti sebelum tanya jawab dikosongkan otomatis setelah sekitar satu hari; tanya jawab yang
            tidak diselesaikan setelah tujuh hari.
          </li>
          <li>Salinan sementara hasil (untuk mencegah proses ganda) dihapus dalam sekitar dua hari.</li>
          <li>Akun, transkrip, jawaban, dan skor disimpan sampai kamu menghapus latihan atau akunmu.</li>
        </ul>
      </Section>

      <Section title="Cookie">
        <p>
          Kami hanya memakai cookie yang diperlukan agar aplikasi berjalan: cookie untuk menjaga kamu tetap masuk, dan
          cookie singkat (hilang dalam sekitar satu menit) untuk menampilkan pemberitahuan setelah masuk, keluar, atau
          menghapus akun. Tidak ada cookie iklan atau pelacak.
        </p>
      </Section>

      <Section id="hak-dan-kontak" title="Hak dan kontak">
        <p>
          Kamu bisa menghapus satu latihan dari halaman Riwayat, atau seluruh akun beserta datanya dari halaman Akun,
          kapan saja. Catatan pemakaian tanpa isi tetap disimpan tanpa kaitan ke akun yang sudah dihapus.
        </p>
        <p>
          Untuk meminta salinan datamu atau bertanya soal privasi, hubungi tim pengembang
          {contact ? (
            <>
              {" "}
              di <a className="font-semibold text-navy underline" href={`mailto:${contact}`}>{contact}</a>.
            </>
          ) : (
            "."
          )}
        </p>
      </Section>

      <Link href="/" className="self-start py-2 font-semibold text-navy underline underline-offset-4">
        Kembali ke beranda
      </Link>
    </main>
  );
}
