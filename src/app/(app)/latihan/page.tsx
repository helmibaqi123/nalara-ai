import { redirect } from "next/navigation";

import { getOptionalUser } from "@/lib/auth";
import { CONSENT_VERSION } from "@/lib/consent";
import { getMe } from "@/lib/me";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function LatihanPage() {
  const user = await getOptionalUser();
  if (!user) redirect("/masuk");

  const me = await getMe(createAdminClient(), user, CONSENT_VERSION);
  if (!me.consent_complete) redirect("/persetujuan");

  const remaining = Math.max(me.quota.daily_limit - me.quota.used_last_24h, 0);

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-5 py-12">
      <h1 className="text-2xl font-semibold">Halo, {me.display_name ?? me.email}</h1>
      <p>
        Sisa sesi latihan 24 jam ini: {remaining} dari {me.quota.daily_limit}.
      </p>
      <p className="text-neutral-600">Form latihan sedang dikerjakan.</p>
      <form action="/auth/keluar" method="post">
        <button type="submit" className="rounded-lg border border-neutral-400 px-4 py-2">
          Keluar
        </button>
      </form>
    </main>
  );
}
