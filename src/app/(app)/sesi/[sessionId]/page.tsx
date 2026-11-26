import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { SessionScreen } from "@/features/session/session-screen";
import { getOptionalUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { getOwnedSession } from "@/lib/sessions";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function SesiPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const user = await getOptionalUser();
  if (!user) redirect("/masuk");

  const { sessionId } = await params;
  // Sesi milik orang lain tampil sama dengan sesi yang tidak ada.
  const session = await getOwnedSession(createAdminClient(), user.id, sessionId).catch((error: unknown) => {
    if (error instanceof AppError && error.code === "NOT_FOUND") notFound();
    throw error;
  });

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-5 py-10">
      <nav aria-label="Navigasi" className="flex flex-wrap items-center gap-4">
        <Image src="/logo.png" alt="" width={36} height={36} />
        <Link href="/latihan" className="underline">
          Latihan baru
        </Link>
        <Link href="/riwayat" className="underline">
          Riwayat
        </Link>
      </nav>
      <SessionScreen sessionId={session.id} status={session.status} />
    </main>
  );
}
