import { notFound, redirect } from "next/navigation";

import { AppNav } from "@/features/nav/app-nav";
import { SessionScreen } from "@/features/session/session-screen";
import { getOptionalUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { describePractice } from "@/lib/practice-labels";
import { formatDate } from "@/lib/practice-name";
import { getPracticeRoot } from "@/lib/practices";
import { getOwnedSession } from "@/lib/sessions";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function SesiPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const user = await getOptionalUser();
  if (!user) redirect("/masuk");

  const { sessionId } = await params;
  const db = createAdminClient();
  // Sesi milik orang lain tampil sama dengan sesi yang tidak ada.
  const session = await getOwnedSession(db, user.id, sessionId).catch((error: unknown) => {
    if (error instanceof AppError && error.code === "NOT_FOUND") notFound();
    throw error;
  });
  const practiceId = session.repeat_of ?? session.id;
  const { name, settings } = describePractice(await getPracticeRoot(db, user.id, practiceId));

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-5 py-10">
      <AppNav />
      <header className="break-words">
        <p className="text-lg font-medium">{name}</p>
        <p className="text-sm text-neutral-600">
          {settings} · {formatDate(session.created_at)}
        </p>
      </header>
      <SessionScreen sessionId={session.id} status={session.status} practiceId={practiceId} practiceName={name} />
    </main>
  );
}
