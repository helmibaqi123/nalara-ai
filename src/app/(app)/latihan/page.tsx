import { redirect } from "next/navigation";

import { AppNavbar } from "@/components/dashboard/app-navbar";
import { PracticeFlow } from "@/features/practice/practice-flow";
import { getOptionalUser } from "@/lib/auth";
import { CONSENT_VERSION } from "@/lib/consent";
import { getMe } from "@/lib/me";
import { content, publicModules } from "@/lib/modules";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function LatihanPage() {
  const user = await getOptionalUser();
  if (!user) redirect("/masuk");

  const me = await getMe(createAdminClient(), user, CONSENT_VERSION);
  if (!me.consent_complete) redirect("/persetujuan");

  const remaining = Math.max(me.quota.daily_limit - me.quota.used_last_24h, 0);
  const modules = publicModules();

  return (
    <div className="min-h-dvh bg-cream text-ink">
      <AppNavbar activePath="/latihan" />
      <main className="mx-auto w-[min(var(--content-width),calc(100%-var(--page-gutter)*2))] py-8 sm:py-10">
        {remaining === 0 ? (
          <p role="status" className="rounded-[28px] bg-butter p-8 text-lg font-semibold text-ink">
            Kuota hari ini habis. Coba lagi setelah 24 jam dari sesi pertama hari ini.
          </p>
        ) : (
          <PracticeFlow
            eventTypes={modules.event_types}
            roles={modules.roles}
            themes={modules.themes}
            referenceHeight={content.rubric.pdf_font_normalization_height_pt}
          />
        )}
      </main>
    </div>
  );
}
