import { redirect } from "next/navigation";

import { AppShellView } from "@/components/app-shell-view";
import { AccountScreen } from "@/features/account/account-screen";
import { getOptionalUser } from "@/lib/auth";
import { CONSENT_VERSION } from "@/lib/consent";
import { getMe } from "@/lib/me";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function AkunPage() {
  const user = await getOptionalUser();
  if (!user) redirect("/masuk");

  const me = await getMe(createAdminClient(), user, CONSENT_VERSION);

  return (
    <AppShellView>
      <AccountScreen
        name={me.display_name ?? "Pengguna"}
        email={me.email}
        remaining={Math.max(me.quota.daily_limit - me.quota.used_last_24h, 0)}
        dailyLimit={me.quota.daily_limit}
      />
    </AppShellView>
  );
}
