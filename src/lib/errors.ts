import { ZodError } from "zod";

import { log } from "@/lib/logger";

// Kode mengikuti dokumen-proyek/05-kontrak-api.yaml
export const ERROR_STATUS = {
  VALIDATION_ERROR: 400,
  UNAUTHENTICATED: 401,
  CONSENT_REQUIRED: 403,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INVALID_STATE: 409,
  AUDIO_MISSING: 409,
  IDEMPOTENCY_CONFLICT: 422,
  DECK_NO_TEXT: 422,
  QUOTA_EXCEEDED: 429,
  PROVIDER_BUSY: 429,
  UPSTREAM_FAILED: 502,
  INTERNAL: 500,
} as const;

export type ErrorCode = keyof typeof ERROR_STATUS;

export class AppError extends Error {
  readonly status: number;

  constructor(
    readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
    this.status = ERROR_STATUS[code];
  }
}

function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof ZodError) {
    return new AppError("VALIDATION_ERROR", "Data yang dikirim tidak valid.");
  }
  return new AppError("INTERNAL", "Terjadi kesalahan pada server.");
}

type RouteHandler<Context> = (request: Request, context: Context) => Response | Promise<Response>;

// Membungkus route handler agar semua error memakai format yang sama dan tidak membocorkan detail.
export function handleRoute<Context = unknown>(
  route: string,
  handler: RouteHandler<Context>,
): (request: Request, context: Context) => Promise<Response> {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      const requestId = crypto.randomUUID();
      const appError = toAppError(error);
      log(appError.status >= 500 ? "error" : "warn", "request gagal", {
        request_id: requestId,
        route,
        status: appError.status,
        code: appError.code,
        error_name: error instanceof Error ? error.name : typeof error,
      });
      return Response.json(
        { error: { code: appError.code, message: appError.message, request_id: requestId } },
        { status: appError.status },
      );
    }
  };
}
