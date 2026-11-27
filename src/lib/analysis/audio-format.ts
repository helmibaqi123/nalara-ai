// Memeriksa byte awal file agar yang dikirim ke transkripsi benar-benar audio yang diizinkan.

const ascii = (bytes: Uint8Array, start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end));

export function matchesAudioType(bytes: Uint8Array, mime: string): boolean {
  switch (mime) {
    case "audio/webm":
      return [0x1a, 0x45, 0xdf, 0xa3].every((value, index) => bytes[index] === value);
    case "audio/ogg":
      return ascii(bytes, 0, 4) === "OggS";
    case "audio/wav":
      return ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WAVE";
    case "audio/mp4":
      return ascii(bytes, 4, 8) === "ftyp";
    default:
      return false;
  }
}
