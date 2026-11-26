import type { AuthUser } from "@/lib/auth";
import { CONSENT_KINDS } from "@/lib/consent";
import { AppError } from "@/lib/errors";
import type { AdminClient } from "@/lib/supabase/admin";

const DAY_MS = 24 * 60 * 60 * 1000;

export type Me = {
  id: string;
  email: string;
  display_name: string | null;
  consent_complete: boolean;
  quota: { daily_limit: number; used_last_24h: number; resets_at: string | null };
};

function check(error: unknown): void {
  if (error) throw new AppError("INTERNAL", "Data tidak bisa dimuat.");
}

// Klien admin melewati RLS: semua query di sini memfilter pemiliknya secara eksplisit.
export async function getMe(db: AdminClient, user: AuthUser, consentVersion: string): Promise<Me> {
  const since = new Date(Date.now() - DAY_MS).toISOString();

  const [profile, consents, usage] = await Promise.all([
    db.from("profiles").select("display_name, daily_session_quota").eq("id", user.id).maybeSingle(),
    db.from("consents").select("kind").eq("user_id", user.id).eq("version", consentVersion),
    db
      .from("api_usage")
      .select("created_at")
      .eq("user_id", user.id)
      .eq("kind", "session")
      .gte("created_at", since)
      .order("created_at", { ascending: true }),
  ]);
  check(profile.error);
  check(consents.error);
  check(usage.error);
  if (!profile.data) throw new AppError("INTERNAL", "Profil tidak ditemukan.");

  const accepted = new Set((consents.data ?? []).map((row) => row.kind));
  const sessions = usage.data ?? [];
  const limit = profile.data.daily_session_quota;
  const oldest = sessions[0]?.created_at;

  return {
    id: user.id,
    email: user.email,
    display_name: profile.data.display_name,
    consent_complete: CONSENT_KINDS.every((kind) => accepted.has(kind)),
    quota: {
      daily_limit: limit,
      used_last_24h: sessions.length,
      resets_at:
        sessions.length >= limit && oldest ? new Date(Date.parse(oldest) + DAY_MS).toISOString() : null,
    },
  };
}

export async function recordConsent(db: AdminClient, userId: string, version: string): Promise<void> {
  const { error } = await db.from("consents").upsert(
    CONSENT_KINDS.map((kind) => ({ user_id: userId, kind, version })),
    { onConflict: "user_id,kind,version", ignoreDuplicates: true },
  );
  check(error);
}
