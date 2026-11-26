import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { PracticeFlow, type RepeatSource } from "@/features/practice/practice-flow";
import { getOptionalUser } from "@/lib/auth";
import { CONSENT_VERSION } from "@/lib/consent";
import { AppError } from "@/lib/errors";
import { getMe } from "@/lib/me";
import { content, publicModules } from "@/lib/modules";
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
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-5 py-10">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Image src="/logo.png" alt="" width={44} height={44} priority className="shrink-0" />
          <div className="min-w-0 break-words">
            <h1 className="text-2xl font-semibold">Halo, {me.display_name ?? me.email}</h1>
            <p className="text-neutral-600">
              Sisa sesi latihan 24 jam ini: {remaining} dari {me.quota.daily_limit}.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/riwayat" className="underline">
            Riwayat
          </Link>
          <Link href="/akun" className="underline">
            Akun
          </Link>
          <form action="/auth/keluar" method="post">
            <button type="submit" className="rounded-lg border border-neutral-400 px-4 py-2">
              Keluar
            </button>
          </form>
        </div>
      </header>

      {remaining === 0 ? (
        <p role="status">Kuota habis. Coba lagi setelah 24 jam dari sesi pertama hari ini.</p>
      ) : (
        <PracticeFlow
          key={repeat?.practiceId ?? "baru"}
          repeat={repeat}
          eventTypes={modules.event_types}
          roles={modules.roles}
          themes={modules.themes}
          referenceHeight={content.rubric.pdf_font_normalization_height_pt}
        />
      )}
    </main>
  );
}
