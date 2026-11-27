// Aturan giliran tanya jawab. Fungsi murni.

export type TurnState = { id: string; parent_turn_id: string | null; status: string };

/** Menunggu jawaban, atau sudah ditranskripsi tetapi belum dinilai. */
export const isPending = (turn: TurnState) => turn.status === "asked" || turn.status === "answered";

/** Pertanyaan utama yang sudah selesai, termasuk lanjutannya. */
export function countAnswered(turns: TurnState[]): number {
  return turns.filter(
    (main) =>
      main.parent_turn_id === null &&
      !isPending(main) &&
      !turns.some((turn) => turn.parent_turn_id === main.id && isPending(turn)),
  ).length;
}
