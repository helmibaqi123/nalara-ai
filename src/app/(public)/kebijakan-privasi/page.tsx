import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Kebijakan Privasi — AI Penguji" };

// Alamat kontak diatur lewat environment variable agar tidak tersimpan di repo publik.
const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section id={title === "Hak dan kontak" ? "hak-dan-kontak" : undefined} className="flex flex-col gap-2">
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
        <p className="text-neutral-600">AI Penguji · berlaku sejak 26 November 2026</p>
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
          <li>Rekaman suara presentasi dan jawaban, beserta transkripnya.</li>
          <li>Skor, bukti penilaian, dan saran.</li>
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
          <li>Rekaman suara dihapus setelah ditranskripsi.</li>
          <li>Teks slide dihapus setelah sesi selesai.</li>
          <li>Akun, transkrip, dan skor disimpan sampai kamu memintanya dihapus.</li>
        </ul>
      </Section>

      <Section title="Cookie">
        <p>Kami hanya memakai cookie yang diperlukan agar kamu tetap masuk.</p>
      </Section>

      <Section title="Hak dan kontak">
        <p>
          Kamu dapat meminta salinan atau penghapusan akun beserta datamu kepada tim pengembang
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
