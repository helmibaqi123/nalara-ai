// Teks pengaturan latihan untuk judul halaman.
import { content } from "@/lib/modules";
import { practiceName } from "@/lib/practice-name";

type Settings = { event_type_id: string; role_id: string; theme_id: string; target_duration_sec: number };

const labelOf = (items: { id: string; label: string }[], id: string) => items.find((item) => item.id === id)?.label ?? id;

export function describePractice(practice: Settings & { title: string | null; created_at: string }) {
  const event = labelOf(content.eventTypes, practice.event_type_id);
  const theme = labelOf(content.themes, practice.theme_id);
  return {
    name: practiceName(practice, event, theme),
    settings: `${event} · ${labelOf(content.roles, practice.role_id)} · ${theme} · ${practice.target_duration_sec / 60} menit`,
  };
}
