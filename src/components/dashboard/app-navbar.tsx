"use client";

// Navbar aplikasi setelah login. Bentuk, efek gulir, dan menu HP sama dengan navbar landing
// (LandingNavbar + landing.module.css): di atas berupa pita navy, setelah digulir menjadi kapsul kaca.
// Isi navigasi mengikuti main: logo ke beranda, Latihan baru, Riwayat, Akun. Lebih ramping dari landing, menu di kanan.
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";

import { useConfirmNavigation } from "@/components/confirm/confirm-provider";
import { LandingIcon } from "@/components/landing/LandingIcon";
import { startNavigationProgress } from "@/components/loading";
import landing from "@/components/landing/landing.module.css";

import styles from "./app-navbar.module.css";

const NAV_ITEMS = [
  { href: "/latihan", label: "Latihan baru" },
  { href: "/riwayat", label: "Riwayat" },
] as const;

/** Bagian berlatar navy: navbar yang melintas di atasnya memakai tema gelap. */
const DARK_SURFACES = "[data-nav-theme='dark']";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppNavbar({ activePath }: { activePath?: string } = {}) {
  const pathname = usePathname();
  const currentPath = activePath ?? pathname;
  const router = useRouter();
  const { hasActiveLeaveGuard, confirmLeave } = useConfirmNavigation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const surfaceRef = useRef<HTMLDivElement>(null);

  function handleNavClick(href: string, closeMobile = false) {
    return (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }

      if (!hasActiveLeaveGuard()) {
        if (closeMobile) setOpen(false);
        return;
      }

      event.preventDefault();
      if (closeMobile) setOpen(false);
      void confirmLeave().then((ok) => {
        if (ok) {
          startNavigationProgress();
          router.push(href);
        }
      });
    };
  }

  // Logika sama dengan LandingNavbar: ambang 76 px untuk menyusut, 48 px untuk kembali (tidak berkedip di batas).
  useEffect(() => {
    let frameId = 0;

    const update = () => {
      frameId = 0;
      const y = window.scrollY;
      setScrolled((prev) => {
        const next = prev ? y >= 48 : y > 76;
        if (!next) {
          setTheme("dark");
          return false;
        }
        const surface = surfaceRef.current;
        if (surface) {
          const rect = surface.getBoundingClientRect();
          const probeY = rect.top + rect.height / 2;
          const overDark = Array.from(document.querySelectorAll(DARK_SURFACES)).some((element) => {
            const box = element.getBoundingClientRect();
            return probeY >= box.top && probeY <= box.bottom;
          });
          setTheme(overDark ? "dark" : "light");
        }
        return true;
      });
    };

    const schedule = () => {
      if (frameId !== 0) return;
      frameId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (frameId !== 0) window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <>
      <div className={`${landing.headerSpacer} ${styles.spacer}`} aria-hidden="true" />
      {/* Beda dengan landing hanya warna pita atas: putih (tema terang), bukan navy. */}
      <header className={`${landing.headerBand} ${styles.bar}`} data-scrolled={scrolled ? "true" : "false"} data-theme={scrolled ? theme : "light"}>
        <div ref={surfaceRef} className={`${landing.headerSurface} ${styles.surface}`}>
          <div className={`${landing.header} ${styles.header}`}>
            <Link
              href="/"
              onClick={handleNavClick("/")}
              className={`${landing.wordmark} ${styles.wordmark}`}
              aria-label="Nalara, beranda"
            >
              <Image src="/logo.png" alt="" width={40} height={40} className={`${landing.logoImage} ${styles.logo}`} />
              <span className={landing.wordmarkText}>
                nalara
                <span className={landing.wordmarkDot} aria-hidden="true">
                  .
                </span>
              </span>
            </Link>

            <nav aria-label="Navigasi" className={`${landing.desktopNav} ${styles.nav}`}>
              {NAV_ITEMS.map((item) => {
                const active = isActive(currentPath, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={handleNavClick(item.href)}
                    aria-current={active ? "page" : undefined}
                    className={active ? styles.active : undefined}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/akun"
                onClick={handleNavClick("/akun")}
                aria-label="Akun"
                title="Akun"
                aria-current={isActive(currentPath, "/akun") ? "page" : undefined}
                className={`${styles.profileButton} ${isActive(currentPath, "/akun") ? styles.profileActive : ""}`}
              >
                <LandingIcon name="user" size={20} />
              </Link>
            </nav>

            <div className={`${landing.navActions} ${styles.actions}`}>
              <button
                type="button"
                className={`${landing.menuButton} ${styles.menu}`}
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                aria-controls="navigasi-aplikasi-seluler"
                aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
              >
                <LandingIcon name={open ? "close" : "menu"} />
              </button>
            </div>

            <nav
              id="navigasi-aplikasi-seluler"
              className={landing.mobileNav}
              aria-label="Navigasi seluler"
              hidden={!open}
              onKeyDown={(event) => {
                if (event.key === "Escape") setOpen(false);
              }}
            >
              {NAV_ITEMS.map((item) => {
                const active = isActive(currentPath, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={active ? styles.mobileActive : undefined}
                    onClick={handleNavClick(item.href, true)}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/akun"
                aria-current={isActive(currentPath, "/akun") ? "page" : undefined}
                className={`${styles.mobileProfileLink} ${isActive(currentPath, "/akun") ? styles.mobileActive : ""}`}
                onClick={handleNavClick("/akun", true)}
              >
                <LandingIcon name="user" size={18} />
                <span>Akun</span>
              </Link>
            </nav>
          </div>
        </div>
      </header>
    </>
  );
}
