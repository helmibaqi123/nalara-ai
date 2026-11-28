import type { ToastOptions, ToastRecord, ToastUpdateOptions, ToastVariant } from "./types";

export const MAX_VISIBLE_TOASTS = 3;
export const DEDUPE_WINDOW_MS = 900;

export const DEFAULT_TOAST_DURATION: Record<ToastVariant, number | null> = {
  success: 6500,
  info: 7000,
  warning: null,
  error: null,
};

export function resolveToastDuration(
  variant: ToastVariant,
  duration?: number | null,
): number | null {
  if (duration === undefined) return DEFAULT_TOAST_DURATION[variant];
  if (duration === null || duration <= 0) return null;
  return duration;
}

export function buildDedupeKey(variant: ToastVariant, title: string, customKey?: string): string {
  return customKey ?? `${variant}::${title.trim()}`;
}

export function addOrUpdateToast(
  current: ToastRecord[],
  options: ToastOptions,
  generatedId: string,
  now: number,
): { next: ToastRecord[]; id: string } {
  const variant: ToastVariant = options.variant ?? "info";
  const duration = resolveToastDuration(variant, options.duration);
  const dedupeKey = buildDedupeKey(variant, options.title, options.dedupeKey);

  // 1. Jika id eksplisit cocok dengan toast yang masih ada (termasuk saat closing), perbarui di tempat.
  if (options.id) {
    const existingById = current.find((item) => item.id === options.id);
    if (existingById) {
      return {
        id: existingById.id,
        next: current.map((item) =>
          item.id === existingById.id
            ? {
                ...item,
                title: options.title,
                description: options.description,
                variant,
                duration,
                dismissible: options.dismissible ?? true,
                actions: options.actions ?? [],
                dedupeKey,
                appearance: options.appearance ?? "auto",
                closing: false,
                createdAt: now,
                timerResetKey: item.timerResetKey + 1,
              }
            : item,
        ),
      };
    }
  }

  // 2. Cegah duplikasi beruntun dari event yang sama atau re-render cepat.
  const duplicate = current.find(
    (item) =>
      !item.closing &&
      item.dedupeKey === dedupeKey &&
      now - item.createdAt < DEDUPE_WINDOW_MS,
  );
  if (duplicate) {
    return { next: current, id: duplicate.id };
  }

  const record: ToastRecord = {
    id: options.id ?? generatedId,
    title: options.title,
    description: options.description,
    variant,
    duration,
    dismissible: options.dismissible ?? true,
    actions: options.actions ?? [],
    dedupeKey,
    appearance: options.appearance ?? "auto",
    closing: false,
    createdAt: now,
    timerResetKey: 0,
  };

  let next = [...current, record];

  // 3. Batasi jumlah toast aktif yang tampil bersamaan.
  const openToasts = next.filter((item) => !item.closing);
  if (openToasts.length > MAX_VISIBLE_TOASTS) {
    const candidateToClose =
      openToasts.find((item) => item.id !== record.id && item.duration !== null) ??
      openToasts.find((item) => item.id !== record.id);

    if (candidateToClose) {
      next = next.map((item) =>
        item.id === candidateToClose.id ? { ...item, closing: true } : item,
      );
    }
  }

  return { next, id: record.id };
}

export function patchToast(
  current: ToastRecord[],
  id: string,
  options: ToastUpdateOptions,
  now: number,
): ToastRecord[] {
  return current.map((item) => {
    if (item.id !== id) return item;
    const nextVariant = options.variant ?? item.variant;
    const nextDuration =
      options.duration !== undefined
        ? resolveToastDuration(nextVariant, options.duration)
        : options.variant !== undefined && options.variant !== item.variant
          ? DEFAULT_TOAST_DURATION[nextVariant]
          : item.duration;
    const nextTitle = options.title ?? item.title;

    const variantChanged = options.variant !== undefined && options.variant !== item.variant;
    const nextDescription =
      options.description !== undefined
        ? options.description
        : variantChanged
          ? undefined
          : item.description;
    const nextActions =
      options.actions !== undefined
        ? options.actions
        : variantChanged
          ? []
          : item.actions;

    return {
      ...item,
      title: nextTitle,
      description: nextDescription,
      variant: nextVariant,
      duration: nextDuration,
      dismissible: options.dismissible ?? item.dismissible,
      actions: nextActions,
      dedupeKey: buildDedupeKey(nextVariant, nextTitle, options.dedupeKey),
      appearance: options.appearance ?? item.appearance,
      closing: false,
      createdAt: now,
      timerResetKey: item.timerResetKey + 1,
    };
  });
}

export function markToastClosing(current: ToastRecord[], id: string): ToastRecord[] {
  return current.map((item) => (item.id === id ? { ...item, closing: true } : item));
}

export function removeToastById(current: ToastRecord[], id: string): ToastRecord[] {
  return current.filter((item) => item.id !== id);
}
