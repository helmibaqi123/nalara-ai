import { AppShellView } from "@/components/app-shell-view";
import { SessionPageSkeleton } from "@/components/loading";

export default function SesiLoading() {
  return (
    <AppShellView>
      <SessionPageSkeleton />
    </AppShellView>
  );
}
