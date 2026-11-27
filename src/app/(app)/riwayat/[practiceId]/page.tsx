import { notFound, redirect } from "next/navigation";

import { AppShellView } from "@/components/app-shell-view";
import { PracticeScreen } from "@/features/history/practice-screen";
import { getOptionalUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { describePractice } from "@/lib/practice-labels";
import { getPractice } from "@/lib/practices";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function LatihanDetailPage({ params }: { params: Promise<{ practiceId: string }> }) {
  const user = await getOptionalUser();
  if (!user) redirect("/masuk");

  const { practiceId } = await params;
  // Latihan milik orang lain tampil sama dengan yang tidak ada.
  const practice = await getPractice(createAdminClient(), user.id, practiceId).catch((error: unknown) => {
    if (error instanceof AppError && error.code === "NOT_FOUND") notFound();
    throw error;
  });
  const { name, settings } = describePractice(practice);

  return (
    <AppShellView>
      <PracticeScreen practice={practice} initialName={name} settings={settings} />
    </AppShellView>
  );
}
