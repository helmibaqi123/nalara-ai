// Tampilan sementara; digantikan komponen ReportView dari frontend (props sama, lihat contract.md).
import type { ReportViewProps } from "@/components/types";
import { formatClock } from "@/features/recording/media";

const GROUPS = [
  { id: "tanya_jawab", label: "Tanya jawab" },
  { id: "penyampaian", label: "Penyampaian" },
  { id: "slide", label: "Slide" },
] as const;

const percent = (value: number) => `${Number((value * 100).toFixed(1))}%`;

export function ReportView({ report }: ReportViewProps) {
  const labels = new Map(report.aspects.map((aspect) => [aspect.aspect_id, aspect.label]));

  return (
    <article className="flex flex-col gap-6 break-words">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Laporan latihan</h1>
        <p className="text-5xl font-semibold">{Math.round(report.total_score)}</p>
        <p className="text-sm text-neutral-600">dari 100</p>
        <p>{report.summary}</p>
      </header>

      <section className="rounded-lg border border-neutral-300 p-3 text-sm">
        <p className="font-medium">
          Bobot {report.weights.basis === "rubrik" ? "dari rubrik" : "dari penalaran tim"}: {report.weights.source}
        </p>
        <p>
          {GROUPS.map((group) => `${group.label} ${percent(report.weights.groups[group.id])}`).join(" · ")}
        </p>
        <p className="text-neutral-600">Skor total = jumlah (skor aspek × bobot). Aspek yang tidak terukur dibagi ulang bobotnya.</p>
      </section>

      {GROUPS.map((group) => (
        <section key={group.id} className="flex flex-col gap-3">
          <h2 className="text-xl font-medium">{group.label}</h2>
          {report.aspects
            .filter((aspect) => aspect.group === group.id)
            .map((aspect) => (
              <div key={aspect.aspect_id} className="rounded-lg border border-neutral-300 p-3">
                <p className="flex flex-wrap justify-between gap-2 font-medium">
                  <span>
                    {aspect.label}
                    {aspect.is_estimate && !aspect.label.includes("perkiraan") && " (perkiraan)"}
                  </span>
                  <span>{aspect.score === null ? "Tidak bisa diukur" : Math.round(aspect.score)}</span>
                </p>
                <p className="text-sm text-neutral-600">Bobot {percent(aspect.weight)}</p>
                {aspect.evidence.length > 0 && (
                  <ul className="list-disc pl-5 text-sm">
                    {aspect.evidence.map((item, index) => (
                      <li key={index}>
                        {item.slide_no ? `Slide ${item.slide_no}: ` : ""}
                        {item.at_ms != null ? `[${formatClock(item.at_ms)}] ` : ""}
                        {item.text}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
        </section>
      ))}

      {report.advice.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-medium">Yang perlu dilatih</h2>
          <ol className="list-decimal pl-5">
            {report.advice.map((item) => (
              <li key={item.aspect_id} className="mb-2">
                <strong>{labels.get(item.aspect_id) ?? item.aspect_id}.</strong> {item.advice}
                {item.example_from_user && (
                  <p className="text-sm text-neutral-700">Susunan ulang jawabanmu: “{item.example_from_user}”</p>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="text-sm">
        <h2 className="text-xl font-medium">Info (tidak dinilai)</h2>
        <p>
          Tempo bicara {Math.round(report.info.wpm)} kata per menit · Durasi presentasi{" "}
          {formatClock(report.info.duration_ms)}
        </p>
      </section>

      <details>
        <summary className="cursor-pointer font-medium">Tanya jawab</summary>
        <ul className="mt-2 flex flex-col gap-2 text-sm">
          {report.qa_turns.map((turn) => (
            <li key={turn.seq}>
              <p className="font-medium">
                Pertanyaan {turn.seq}
                {turn.is_followup ? " (lanjutan)" : ""}: {turn.question_text}
              </p>
              <p>{turn.answer_text || "(tidak ada ucapan yang terbaca)"}</p>
            </li>
          ))}
        </ul>
      </details>

      <details>
        <summary className="cursor-pointer font-medium">Transkrip presentasi</summary>
        <p className="mt-2 text-sm">{report.transcript.presentation}</p>
      </details>

      <p className="text-sm text-neutral-600">{report.disclaimer}</p>
    </article>
  );
}
