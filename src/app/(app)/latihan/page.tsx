import { notFound, redirect } from "next/navigation";

import { AppShellView } from "@/components/app-shell-view";
import { PracticeHeaderView } from "@/components/practice-header-view";
import { PracticeFlow, type RepeatSource } from "@/features/practice/practice-flow";
import { getOptionalUser } from "@/lib/auth";
import { CONSENT_VERSION } from "@/lib/consent";
import { AppError } from "@/lib/errors";
import { getMe } from "@/lib/me";
import { content, publicModules, readabilityThresholds } from "@/lib/modules";
import { describePractice } from "@/lib/practice-labels";
import { getPractice, previousAdvice } from "@/lib/practices";
import { createAdminClient, type AdminClient } from "@/lib/supabase/admin";

async function repeatSource(db: AdminClient, userId: string, practiceId: string): Promise<RepeatSource> {
  const practice = await getPractice(db, userId, practiceId).catch((error: unknown) => {
    if (error instanceof AppError && error.code === "NOT_FOUND") notFound();
    throw error;
  });
  return {
    practiceId: practice.id,
    name: describePractice(practice).name,
    eventTypeId: practice.event_type_id,
    roleId: practice.role_id,
    themeId: practice.theme_id,
    minutes: practice.target_duration_sec / 60,
    previous: await previousAdvice(db, userId, practice),
  };
}

export default async function LatihanPage({ searchParams }: { searchParams: Promise<{ ulang?: string }> }) {
  const user = await getOptionalUser();
  if (!user) redirect("/masuk");

  const db = createAdminClient();
  const me = await getMe(db, user, CONSENT_VERSION);
  if (!me.consent_complete) redirect("/persetujuan");

  const { ulang } = await searchParams;
  const repeat = ulang ? await repeatSource(db, user.id, ulang) : undefined;
  const remaining = Math.max(me.quota.daily_limit - me.quota.used_last_24h, 0);
  const modules = publicModules();

  return (
    <AppShellView>
      <PracticeHeaderView name={me.display_name ?? me.email} remaining={remaining} dailyLimit={me.quota.daily_limit} />
      {remaining > 0 && (
        <PracticeFlow
          key={repeat?.practiceId ?? "baru"}
          repeat={repeat}
          eventTypes={modules.event_types}
          roles={modules.roles}
          themes={modules.themes}
          referenceHeight={content.rubric.pdf_font_normalization_height_pt}
          readability={readabilityThresholds()}
        />
      )}
    </AppShellView>
  );
}
