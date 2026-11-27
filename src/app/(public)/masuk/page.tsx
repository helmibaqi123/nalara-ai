import { AuthSplitLayout } from "@/components/auth-split-layout";
import { redirect } from "next/navigation";

import { GoogleButton } from "@/features/auth/google-button";
import { getOptionalUser } from "@/lib/auth";
import { supabasePublicConfig } from "@/lib/supabase/config";

export default async function MasukPage({ searchParams }: { searchParams: Promise<{ gagal?: string }> }) {
  const { gagal } = await searchParams;
  if (await getOptionalUser()) redirect("/latihan");

  return (
    <AuthSplitLayout>
      <h1 className="mb-8 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">Masuk ke Nalara</h1>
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
    </AuthSplitLayout>
  );
}
