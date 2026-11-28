import { AppShellView } from "@/components/app-shell-view";
import { AccountSkeleton } from "@/components/loading";

export default function AkunLoading() {
  return (
    <AppShellView>
      <AccountSkeleton />
    </AppShellView>
  );
}
