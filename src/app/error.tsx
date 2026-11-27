"use client";

import { ServerErrorView } from "@/components/support/status-pages";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ServerErrorView onRetry={reset} />;
}
