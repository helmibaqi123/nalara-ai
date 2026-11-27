import { AppShellView } from "@/components/app-shell-view";
import { HistoryList } from "@/features/history/history-list";
import { publicModules } from "@/lib/modules";

export default function RiwayatPage() {
  const { event_types: eventTypes, roles, themes } = publicModules();

  return (
    <AppShellView>
      <HistoryList eventTypes={eventTypes} roles={roles} themes={themes} />
    </AppShellView>
  );
}
