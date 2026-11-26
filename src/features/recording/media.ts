export type AudioMime = "audio/webm" | "audio/mp4" | "audio/ogg";

// Safari memakai mp4; Chrome dan Firefox memakai webm.
const CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];

export function pickMimeType(): { full: string; base: AudioMime } | null {
  if (typeof MediaRecorder === "undefined") return null;
  const full = CANDIDATES.find((type) => MediaRecorder.isTypeSupported(type));
  return full ? { full, base: full.split(";")[0] as AudioMime } : null;
}

export const canRecord = () => Boolean(navigator.mediaDevices?.getUserMedia) && pickMimeType() !== null;

export function formatClock(ms: number): string {
  const total = Math.floor(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}
