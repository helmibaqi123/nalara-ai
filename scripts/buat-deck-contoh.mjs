// Membuat public/contoh-deck.pdf: deck karangan agar pengunjung bisa langsung mencoba.
// Jalankan: node scripts/buat-deck-contoh.mjs
// Ditulis langsung sebagai PDF (huruf standar Helvetica) tanpa pustaka tambahan.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// [judul, [butir]]
const SLIDES = [
  ["PantauKolam", ["Pemantau kualitas air untuk kolam lele", "Deck contoh dengan data karangan"]],
  ["Masalah", ["Peternak lele sering terlambat tahu air kolam memburuk", "Kematian ikan dalam satu siklus bisa mencapai 30%"]],
  ["Solusi", ["Sensor pH dan suhu terhubung ke aplikasi ponsel", "Peringatan otomatis saat nilai di luar batas aman"]],
  ["Kebaruan", ["Bekerja tanpa internet lewat Bluetooth", "Alat pertama di kabupaten kami yang bisa dipakai tanpa internet"]],
  ["Bukti Uji Coba", ["Diuji di 12 kolam selama 8 minggu", "Akurasi sensor pH 95%", "Kematian ikan turun dari 30% menjadi 18%"]],
  [
    "Dampak",
    [
      "Menekan kerugian peternak kecil",
      "Peternak tidak perlu memeriksa air secara manual setiap jam, sehingga waktu kerja bisa dipakai untuk memberi pakan, membersihkan kolam, mencatat panen, dan menjual hasil",
      "Data kualitas air tersimpan di ponsel sehingga pola penurunan bisa dikenali lebih awal oleh peternak dan pendamping lapangan",
    ],
  ],
  ["Keberlanjutan", ["Biaya alat Rp350.000 per unit", "Perawatan sensor dilakukan oleh koperasi peternak"]],
];

const escape = (text) => text.replace(/[\\()]/g, "\\$&");

function wrap(text, max) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (next.length > max) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines;
}

function content([title, bullets]) {
  const draw = (font, size, x, y, text) => `BT /${font} ${size} Tf ${x} ${y} Td (${escape(text)}) Tj ET`;
  const dense = bullets.join(" ").length > 220;
  const size = dense ? 20 : 24;
  const parts = [draw("F2", 36, 60, 460, title)];
  let y = 390;
  for (const bullet of bullets) {
    wrap(bullet, dense ? 78 : 62).forEach((line, i) => {
      parts.push(draw("F1", size, i === 0 ? 60 : 78, y, i === 0 ? `- ${line}` : line));
      y -= size + 10;
    });
    y -= 10;
  }
  return parts.join("\n");
}

const pageIds = SLIDES.map((_, i) => 5 + i * 2);
const objects = [];
objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${SLIDES.length} /MediaBox [0 0 960 540] >>`;
objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
objects[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
SLIDES.forEach((slide, i) => {
  const stream = content(slide);
  objects[pageIds[i]] = `<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${pageIds[i] + 1} 0 R >>`;
  objects[pageIds[i] + 1] = `<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`;
});

let pdf = "%PDF-1.4\n";
const offsets = [];
for (let id = 1; id < objects.length; id++) {
  offsets[id] = Buffer.byteLength(pdf, "latin1");
  pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
}
const xref = Buffer.byteLength(pdf, "latin1");
pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
for (let id = 1; id < objects.length; id++) pdf += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;

writeFileSync(fileURLToPath(new URL("../public/contoh-deck.pdf", import.meta.url)), Buffer.from(pdf, "latin1"));
process.stdout.write(`public/contoh-deck.pdf dibuat (${SLIDES.length} slide)\n`);
