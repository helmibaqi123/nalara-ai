import { AppShellView } from "@/components/app-shell-view";
import { HistoryPageSkeleton } from "@/components/loading";

export default function RiwayatLoading() {
  return (
    <AppShellView>
      <HistoryPageSkeleton />
    </AppShellView>
  );
}
