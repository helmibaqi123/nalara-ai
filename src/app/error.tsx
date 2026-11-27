"use client";

import { ServerErrorView } from "@/components/support/status-pages";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return <ServerErrorView onRetry={retry} />;
}
