import { AppNav } from "@/features/nav/app-nav";
import { HistoryList } from "@/features/history/history-list";
import { publicModules } from "@/lib/modules";

export default function RiwayatPage() {
  const { event_types: eventTypes, roles, themes } = publicModules();

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-5 py-10">
      <AppNav />
      <HistoryList eventTypes={eventTypes} roles={roles} themes={themes} />
    </main>
  );
}
