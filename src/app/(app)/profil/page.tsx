import { redirect } from "next/navigation";

import { AppNavbar } from "@/components/dashboard/app-navbar";
import type { ProfileData } from "@/components/profile/types";
import { ProfileClient } from "@/features/profile/profile-client";
import { getOptionalUser } from "@/lib/auth";
import { CONSENT_VERSION } from "@/lib/consent";
import { getMe } from "@/lib/me";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

function formatProvider(provider: unknown): string | null {
  if (provider === "google") return "Google";
  if (provider === "email") return "Email";
  return null;
}

export default async function ProfilPage() {
  const user = await getOptionalUser();
  if (!user) redirect("/masuk");

  const db = createAdminClient();
  const me = await getMe(db, user, CONSENT_VERSION);
  if (!me.consent_complete) redirect("/persetujuan");

  let profile: ProfileData | null = null;
  let loadError: string | null = null;

  try {
    const supabase = await createClient();
    const { data: authData } = await supabase.auth.getUser();
    const authUser = authData.user;

    const avatarUrl =
      typeof authUser?.user_metadata?.avatar_url === "string"
        ? authUser.user_metadata.avatar_url
        : typeof authUser?.user_metadata?.picture === "string"
          ? authUser.user_metadata.picture
          : null;

    const providerLabel = formatProvider(authUser?.app_metadata?.provider) ?? "Google";

    profile = {
      displayName: me.display_name,
      email: me.email || null,
      avatarUrl,
      authProviderLabel: providerLabel,
      consentComplete: me.consent_complete,
    };
  } catch {
    loadError = "Informasi profil tidak dapat dimuat saat ini. Coba lagi.";
  }

  return (
    <div className="min-h-dvh bg-cream text-ink">
      <AppNavbar activePath="/profil" />
      {/* Lebar & gutter sama dengan .container di landing page */}
      <main className="mx-auto w-[min(var(--content-width),calc(100%-var(--page-gutter)*2))] py-8 sm:py-10">
        <ProfileClient profile={profile} error={loadError} />
      </main>
    </div>
  );
}
