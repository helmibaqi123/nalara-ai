import { notFound, redirect } from "next/navigation";

import { AppShellView } from "@/components/app-shell-view";
import { SessionHeaderView } from "@/components/session-header-view";
import { SessionScreen } from "@/features/session/session-screen";
import { getOptionalUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { publicModules } from "@/lib/modules";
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
  const roleLabel = publicModules().roles.find((role) => role.id === session.role_id)?.label;

  return (
    <AppShellView>
      <SessionHeaderView name={name} settings={settings} date={formatDate(session.created_at)} />
      <SessionScreen
        sessionId={session.id}
        status={session.status}
        practiceId={practiceId}
        practiceName={name}
        roleLabel={roleLabel}
      />
    </AppShellView>
  );
}
