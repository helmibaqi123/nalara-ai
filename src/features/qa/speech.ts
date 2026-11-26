// Membacakan pertanyaan dengan suara browser. Selalu selesai, juga bila suara tidak tersedia;
// teks pertanyaan tetap tampil di layar.

export function speak(text: string): Promise<void> {
  return new Promise((resolve) => {
    const synth = typeof window === "undefined" ? undefined : window.speechSynthesis;
    if (!synth) return resolve();
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "id-ID";
    const voice = synth.getVoices().find((item) => item.lang.toLowerCase().startsWith("id"));
    if (voice) utterance.voice = voice;

    // Sebagian browser tidak pernah memanggil onend.
    const timer = setTimeout(resolve, 3000 + text.length * 120);
    const finish = () => {
      clearTimeout(timer);
      resolve();
    };
    utterance.onend = finish;
    utterance.onerror = finish;
    synth.speak(utterance);
  });
}

export function stopSpeaking(): void {
  window.speechSynthesis?.cancel();
}
