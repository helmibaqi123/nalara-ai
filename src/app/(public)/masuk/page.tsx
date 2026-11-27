import { redirect } from "next/navigation";

import { AuthSplitLayout, StepIndicator } from "@/components/auth-split-layout";
import { GoogleButton } from "@/features/auth/google-button";
import { getOptionalUser } from "@/lib/auth";
import { supabasePublicConfig } from "@/lib/supabase/config";

export default async function MasukPage({ searchParams }: { searchParams: Promise<{ gagal?: string }> }) {
  const { gagal } = await searchParams;
  if (await getOptionalUser()) redirect("/latihan");

  return (
    <AuthSplitLayout>
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-3">
          <StepIndicator step={1} />
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">Masuk ke Nalara</h1>
        </header>
        {gagal && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            Proses masuk gagal. Coba lagi.
          </p>
        )}
        {supabasePublicConfig() ? (
          <GoogleButton />
        ) : (
          <p className="text-muted">Layanan masuk belum dikonfigurasi.</p>
        )}
      </div>
    </AuthSplitLayout>
  );
}
