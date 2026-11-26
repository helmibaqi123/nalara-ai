import { redirect } from "next/navigation";

import { ConsentForm } from "@/features/consent/consent-form";
import { getOptionalUser } from "@/lib/auth";
import { CONSENT_TEXT, CONSENT_VERSION } from "@/lib/consent";
import { getMe } from "@/lib/me";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function PersetujuanPage() {
  const user = await getOptionalUser();
  if (!user) redirect("/masuk");

  const me = await getMe(createAdminClient(), user, CONSENT_VERSION);
  if (me.consent_complete) redirect("/latihan");

  return (
    <main className="mx-auto flex max-w-lg flex-col gap-6 px-5 py-12">
      <h1 className="text-2xl font-semibold">Sebelum mulai</h1>
      <ConsentForm version={CONSENT_VERSION} text={CONSENT_TEXT} />
    </main>
  );
}
