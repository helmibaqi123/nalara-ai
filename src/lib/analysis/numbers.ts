// Menyeragamkan angka agar ucapan ("delapan puluh persen") bisa dibandingkan dengan slide ("80%").
// Fungsi murni.

const UNITS = new Map(
  ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"].map((word, n) => [word, n]),
);
const FIXED = new Map([["sepuluh", 10], ["sebelas", 11], ["seratus", 100]]);
// "seribu" dan "sejuta" sudah memuat pengali satu.
const ONE_SCALES = new Map([["seribu", 1_000], ["sejuta", 1_000_000]]);
const SCALES = new Map([
  ["ribu", 1_000], ["juta", 1_000_000], ["miliar", 1_000_000_000], ["milyar", 1_000_000_000],
  ["triliun", 1_000_000_000_000],
]);
const DIGITS = /^\d+(?:[.,]\d+)*%?$/;

// "1.000.000" -> "1000000", "3,5" -> "3.5"
export function canonicalNumber(raw: string): string {
  const percent = raw.trim().endsWith("%") ? "%" : "";
  let value = raw.replace(/[%\s]/g, "");
  if (/^\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(value)) value = value.replace(/\./g, "");
  const number = Number(value.replace(",", "."));
  return Number.isFinite(number) ? `${number}${percent}` : raw;
}

type Run = { total: number; current: number; pending: number | null; decimals: string | null; percent: boolean };

const emptyRun = (): Run => ({ total: 0, current: 0, pending: null, decimals: null, percent: false });
const decimalPart = (run: Run) => (run.decimals ? Number(`0.${run.decimals}`) : 0);

export function normalizeNumbers(text: string): string {
  const output: string[] = [];
  const state: { run: Run | null } = { run: null };

  const flush = (tail = "") => {
    const run = state.run;
    if (!run) return;
    const value = run.total + run.current + (run.pending ?? 0) + decimalPart(run);
    output.push(`${Number(value.toFixed(4))}${run.percent ? "%" : ""}${tail}`);
    state.run = null;
  };
  const start = (): Run => (state.run ??= emptyRun());

  // Mengolah satu kata angka; false berarti bukan bagian dari angka.
  const consume = (word: string): boolean => {
    if (DIGITS.test(word)) {
      flush();
      const canonical = canonicalNumber(word);
      const run = start();
      run.pending = Number(canonical.replace("%", ""));
      run.percent = canonical.endsWith("%");
      return true;
    }
    const unit = UNITS.get(word);
    if (unit !== undefined) {
      const active = state.run;
      if (active && active.decimals !== null) active.decimals += String(unit);
      else {
        if (active && (active.pending !== null || active.percent)) flush();
        start().pending = unit;
      }
      return true;
    }
    const fixed = FIXED.get(word);
    if (fixed !== undefined) {
      if (state.run && state.run.pending !== null) flush();
      start().current += fixed;
      return true;
    }
    const one = ONE_SCALES.get(word);
    if (one !== undefined) {
      const run = start();
      run.total += one;
      Object.assign(run, { current: 0, pending: null });
      return true;
    }

    const run = state.run;
    if (!run) return false;
    if (word === "belas" && run.pending !== null) {
      run.current += 10 + run.pending;
      run.pending = null;
    } else if (word === "puluh" || word === "ratus") {
      run.current += (run.pending ?? 1) * (word === "puluh" ? 10 : 100);
      run.pending = null;
    } else if (SCALES.has(word)) {
      run.total += (run.current + (run.pending ?? 0) + decimalPart(run) || 1) * SCALES.get(word)!;
      Object.assign(run, { current: 0, pending: null, decimals: null });
    } else if (word === "koma") {
      run.decimals = "";
    } else if (word === "persen") {
      run.percent = true;
    } else {
      return false;
    }
    return true;
  };

  for (const token of text.split(/\s+/).filter(Boolean)) {
    const [, head, core, tail] = token.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}%]*)$/u) ?? ["", "", token, ""];
    if (head) flush();

    if (!consume(core.toLowerCase())) {
      flush();
      output.push(token);
    } else if (tail || core.toLowerCase() === "persen") {
      flush(tail);
    }
  }
  flush();
  return output.join(" ");
}

export function spokenNumbers(text: string): string[] {
  const found = normalizeNumbers(text).match(/\d+(?:[.,]\d+)*%?/g) ?? [];
  return [...new Set(found.map(canonicalNumber))];
}
