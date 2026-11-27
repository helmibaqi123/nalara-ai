import Image from "next/image";
import Link from "next/link";

export const BRAND_NAME = "nalara";

export function BrandLogo({ href = "/", size = 40 }: { href?: string; size?: number }) {
  return (
    <Link
      href={href}
      aria-label={`${BRAND_NAME}, beranda`}
      className="inline-flex min-h-11 items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight text-navy"
    >
      <Image src="/logo.png" alt="" width={size} height={size} className="rounded-[10px]" />
      {BRAND_NAME}
    </Link>
  );
}
