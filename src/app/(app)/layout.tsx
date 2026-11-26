// Halaman di grup ini bersifat pribadi: selalu dirender per request, tidak pernah dibuat statis saat build.
export const dynamic = "force-dynamic";

export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
