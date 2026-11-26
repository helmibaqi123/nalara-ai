import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Kebijakan Privasi — AI Penguji" };

// Alamat kontak diatur lewat environment variable agar tidak tersimpan di repo publik.
const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="flex flex-col gap-2">
      <h2 className="text-xl font-medium">{title}</h2>
      {children}
    </section>
  );
}

export default function KebijakanPrivasiPage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-8 px-5 py-12 text-neutral-800">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold">Kebijakan Privasi</h1>
        <p className="text-neutral-600">AI Penguji · berlaku sejak 27 November 2026</p>
        <p>
          AI Penguji adalah aplikasi latihan presentasi dan tanya jawab untuk pengguna berusia 18 tahun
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
        <p>Kami hanya memakai cookie yang diperlukan agar kamu tetap masuk.</p>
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
              di <a className="underline" href={`mailto:${contact}`}>{contact}</a>.
            </>
          ) : (
            "."
          )}
        </p>
      </Section>

      <Link href="/" className="underline">
        Kembali ke beranda
      </Link>
    </main>
  );
}
