import { AppShellView } from "@/components/app-shell-view";
import { PracticePageSkeleton } from "@/components/loading";

export default function LatihanLoading() {
  return (
    <AppShellView>
      <PracticePageSkeleton />
    </AppShellView>
  );
}
