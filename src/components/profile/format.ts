// Zona waktu tetap supaya hasil server & browser sama (hindari hydration mismatch).
const TZ = "Asia/Jakarta";

const dayMonthYear = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: TZ });
const dayMonth = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: TZ });
const hourMinute = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: TZ });

export const formatDate = (iso: string) => dayMonthYear.format(new Date(iso));
export const formatDayMonth = (iso: string) => dayMonth.format(new Date(iso));
export const formatTime = (iso: string) => hourMinute.format(new Date(iso));
