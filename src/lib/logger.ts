// Hanya field di bawah yang boleh dicatat. Teks deck, transkrip, email, dan nama tidak boleh masuk log.
type LogFields = {
  request_id?: string;
  route?: string;
  status?: number;
  latency_ms?: number;
  code?: string;
  error_name?: string;
  provider?: string;
  prompt_id?: string;
  session_id?: string;
};

const ALLOWED_FIELDS: (keyof LogFields)[] = [
  "request_id",
  "route",
  "status",
  "latency_ms",
  "code",
  "error_name",
  "provider",
  "prompt_id",
  "session_id",
];

export type LogLevel = "info" | "warn" | "error";

export function formatLog(level: LogLevel, message: string, fields: LogFields = {}): string {
  const safe = Object.fromEntries(
    ALLOWED_FIELDS.filter((key) => fields[key] !== undefined).map((key) => [key, fields[key]]),
  );
  return JSON.stringify({ ts: new Date().toISOString(), level, message, ...safe });
}

export function log(level: LogLevel, message: string, fields?: LogFields): void {
  const stream = level === "error" ? process.stderr : process.stdout;
  stream.write(`${formatLog(level, message, fields)}\n`);
}
