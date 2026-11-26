import { redirect } from "next/navigation";

import { GoogleButton } from "@/features/auth/google-button";
import { getOptionalUser } from "@/lib/auth";
import { supabasePublicConfig } from "@/lib/supabase/config";

export default async function MasukPage({ searchParams }: { searchParams: Promise<{ gagal?: string }> }) {
  const { gagal } = await searchParams;
  if (await getOptionalUser()) redirect("/latihan");

  return (
    <main className="mx-auto flex max-w-sm flex-col gap-6 px-5 py-16">
      <h1 className="text-2xl font-semibold">Masuk ke AI Penguji</h1>
      {gagal && (
        <p role="alert" className="text-red-700">
          Proses masuk gagal. Coba lagi.
        </p>
      )}
      {supabasePublicConfig() ? (
        <GoogleButton />
      ) : (
        <p className="text-neutral-600">Layanan masuk belum dikonfigurasi.</p>
      )}
    </main>
  );
}
