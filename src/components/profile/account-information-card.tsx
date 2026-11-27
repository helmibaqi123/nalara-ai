import type { ProfileData } from "@/components/profile/types";

function getInitials(displayName: string | null, email: string | null): string {
  const source = displayName?.trim() || email?.trim() || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AccountInformationCard({ profile }: { profile: ProfileData }) {
  const initials = getInitials(profile.displayName, profile.email);

  return (
    <section
      aria-labelledby="account-info-heading"
      className="animate-fade-up flex flex-col gap-5 rounded-[1.5rem] border border-warm-border bg-white p-6 shadow-[0_6px_22px_rgba(32,37,52,0.03)]"
    >
      <div className="flex items-center gap-4">
        {profile.avatarUrl ? (
          // Avatar berasal dari penyedia auth eksternal.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.avatarUrl}
            alt={profile.displayName ? `Avatar ${profile.displayName}` : "Avatar pengguna"}
            referrerPolicy="no-referrer"
            className="size-14 shrink-0 rounded-full border border-warm-border object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-navy font-display text-lg font-extrabold text-butter"
          >
            {initials}
          </div>
        )}

        <div className="min-w-0">
          <h2 id="account-info-heading" className="font-display text-lg font-extrabold text-ink">
            Informasi akun
          </h2>
          <p className="text-xs text-muted">Data akun terhubung secara baca-saja.</p>
        </div>
      </div>

      <dl className="flex flex-col gap-4 border-t border-warm-border/80 pt-4">
        <div className="flex flex-col gap-1">
          <dt className="text-xs font-semibold text-muted">Nama tampilan</dt>
          <dd className="text-sm font-medium break-words text-ink">
            {profile.displayName?.trim() || "Belum tersedia"}
          </dd>
        </div>

        <div className="flex flex-col gap-1">
          <dt className="text-xs font-semibold text-muted">Email</dt>
          <dd className="text-sm font-medium break-all text-ink">
            {profile.email?.trim() || "Belum tersedia"}
          </dd>
        </div>

        <div className="flex flex-col gap-1">
          <dt className="text-xs font-semibold text-muted">Metode masuk</dt>
          <dd className="text-sm font-medium text-ink">
            {profile.authProviderLabel ?? "Belum tersedia"}
          </dd>
        </div>
      </dl>
    </section>
  );
}
