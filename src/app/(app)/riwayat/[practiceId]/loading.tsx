import { AppShellView } from "@/components/app-shell-view";
import { PracticeDetailSkeleton } from "@/components/loading";

export default function RiwayatDetailLoading() {
  return (
    <AppShellView>
      <PracticeDetailSkeleton />
    </AppShellView>
  );
}
