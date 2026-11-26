"use client";

import { useState } from "react";

import { AuthSplitLayout } from "@/components/auth-split-layout";
import { ConsentView } from "@/components/consent-view";
import { EmailLoginView } from "@/components/email-login-view";

export function AuthPreview({ consentText }: { consentText: string }) {
  const [screen, setScreen] = useState<"masuk" | "persetujuan">("masuk");
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [ageChecked, setAgeChecked] = useState(false);
  const [dataChecked, setDataChecked] = useState(false);
  const [consentBusy, setConsentBusy] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-warm-border bg-white px-5 py-3 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-ink">Pratinjau Auth:</span>
          <button
            type="button"
            onClick={() => setScreen("masuk")}
            className={`min-h-9 rounded-full px-3.5 py-1 font-medium transition ${
              screen === "masuk" ? "bg-navy text-white" : "bg-cream text-ink hover:bg-warm-border/60"
            }`}
          >
            A1 · Masuk
          </button>
          <button
            type="button"
            onClick={() => setScreen("persetujuan")}
            className={`min-h-9 rounded-full px-3.5 py-1 font-medium transition ${
              screen === "persetujuan" ? "bg-navy text-white" : "bg-cream text-ink hover:bg-warm-border/60"
            }`}
          >
            A2 · Persetujuan
          </button>
        </div>

        {screen === "masuk" ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSentTo((v) => (v ? null : email.trim() || "rina@kampus.ac.id"))}
              className="rounded-lg border border-warm-border px-3 py-1 text-xs font-medium text-ink"
            >
              Toggle terkirim ({sentTo ? "ya" : "tidak"})
            </button>
            <button
              type="button"
              onClick={() => setLoginBusy((v) => !v)}
              className="rounded-lg border border-warm-border px-3 py-1 text-xs font-medium text-ink"
            >
              Toggle sibuk ({loginBusy ? "ya" : "tidak"})
            </button>
            <button
              type="button"
              onClick={() =>
                setLoginError((v) => (v ? null : "Gagal mengirim link masuk. Periksa emailmu lalu coba lagi."))
              }
              className="rounded-lg border border-warm-border px-3 py-1 text-xs font-medium text-ink"
            >
              Toggle error ({loginError ? "ada" : "tidak"})
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setConsentBusy((v) => !v)}
              className="rounded-lg border border-warm-border px-3 py-1 text-xs font-medium text-ink"
            >
              Toggle sibuk ({consentBusy ? "ya" : "tidak"})
            </button>
            <button
              type="button"
              onClick={() =>
                setConsentError((v) => (v ? null : "Persetujuan gagal disimpan. Coba lagi."))
              }
              className="rounded-lg border border-warm-border px-3 py-1 text-xs font-medium text-ink"
            >
              Toggle error ({consentError ? "ada" : "tidak"})
            </button>
          </div>
        )}
      </div>

      <AuthSplitLayout>
        {screen === "masuk" ? (
          <EmailLoginView
            email={email}
            sentTo={sentTo}
            busy={loginBusy}
            error={loginError}
            onEmailChange={(v) => {
              setEmail(v);
              if (loginError) setLoginError(null);
            }}
            onSubmit={() => {
              const trimmed = email.trim();
              if (!trimmed || !trimmed.includes("@")) {
                setLoginError("Masukkan alamat email yang valid.");
                return;
              }
              setLoginError(null);
              setSentTo(trimmed);
            }}
            onResend={() => setLoginError(null)}
            onReset={() => {
              setSentTo(null);
              setLoginError(null);
            }}
          />
        ) : (
          <ConsentView
            text={consentText}
            ageChecked={ageChecked}
            dataChecked={dataChecked}
            busy={consentBusy}
            error={consentError}
            onAgeChange={setAgeChecked}
            onDataChange={setDataChecked}
            onSubmit={() => setConsentBusy(true)}
          />
        )}
      </AuthSplitLayout>
    </div>
  );
}
