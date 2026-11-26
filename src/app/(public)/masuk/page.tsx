import { redirect } from "next/navigation";

import { AuthSplitLayout } from "@/components/auth-split-layout";
import { EmailLoginForm } from "@/features/auth/email-login-form";
import { getOptionalUser } from "@/lib/auth";
import { supabasePublicConfig } from "@/lib/supabase/config";

export default async function MasukPage({ searchParams }: { searchParams: Promise<{ gagal?: string }> }) {
  const { gagal } = await searchParams;
  if (await getOptionalUser()) redirect("/latihan");

  return (
    <AuthSplitLayout>
      <EmailLoginForm
        configured={Boolean(supabasePublicConfig())}
        initialError={
          gagal ? "Tautan masuk tidak valid atau sudah kedaluwarsa. Kirim ulang link masuk." : null
        }
      />
    </AuthSplitLayout>
  );
}
