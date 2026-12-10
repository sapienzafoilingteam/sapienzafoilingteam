"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Button } from "@sft/design-system";

import { useLanguage } from "../context/LanguageContext";
import { navbarTranslations } from "../translations/navbar";
import { sftDayPromoTranslations } from "../translations/sftDayPromo";
import { isSftDayPromoActive } from "../lib/sft-day-promo";
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  // null while we resolve the campaign window on the client, so the static
  // render never disagrees with hydration after the deadline.
  const [sftDayActive, setSftDayActive] = useState<boolean | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  const { language, setLanguage } = useLanguage();
  const t = navbarTranslations[language];
  const promo = sftDayPromoTranslations[language];
  const items = [
    { label: t.boat, href: "/boat" },
    { label: t.team, href: "/team" },
    { label: t.sponsor, href: "/sponsor" },
    { label: t.contact, href: "/contact" },
    { label: t.blog, href: "/blog" },
  ];
  useEffect(() => {
    setOpen(false);
  }, [path]);
  useEffect(() => {
    setSftDayActive(isSftDayPromoActive());
  }, []);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  useEffect(() => {
    const update = () => setCompact(previous => window.scrollY > (previous ? 24 : 64));
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  if (path?.startsWith("/admin")) return null;
  return (
    <header className="sft-root sft-site-header" data-compact={compact && !open}>
      <a href="#main-content" className="sft-site-skip">
        {language === "it" ? "Vai al contenuto" : "Skip to content"}
      </a>
      <nav
        aria-label={
          language === "it" ? "Navigazione principale" : "Main navigation"
        }
        className="sft-site-nav"
      >
        <Link href="/" aria-label="Sapienza Foiling Team — Home">
          <span className="sft-brand sft-site-nav-lockup">
            <img
              src="/brand/logos/sft-burgundy.svg"
              alt=""
              width={36}
              height={48}
            />
            <svg
              className="sft-site-wordmark"
              viewBox="0 0 156 48"
              aria-hidden="true"
            >
              <text
                x="0"
                y="21"
                textLength="156"
                lengthAdjust="spacingAndGlyphs"
              >
                SAPIENZA
              </text>
              <text
                x="0"
                y="46"
                textLength="156"
                lengthAdjust="spacingAndGlyphs"
              >
                FOILING TEAM
              </text>
            </svg>
          </span>
        </Link>
        <div className="sft-site-desktop-nav" data-testid="desktop-nav">
          {sftDayActive === null && (
            <span className="sft-site-sftday-placeholder" aria-hidden="true" />
          )}
          {sftDayActive && (
            <Link
              href="/sft-day"
              className="sft-site-sftday-link"
              aria-label={promo.navAria}
              aria-current={path === "/sft-day" ? "page" : undefined}
            >
              <span className="sft-site-sftday-label">{promo.navLabel}</span>
              <span className="sft-site-sftday-date" aria-hidden="true">
                {promo.navDate}
              </span>
            </Link>
          )}
          {items.map((item) => (
            <Link
              href={item.href}
              className={item.href === "/boat" ? "sft-site-boat-link" : undefined}
              key={item.href}
              aria-current={path === item.href ? "page" : undefined}
            >
              {item.label}
              {item.href === "/boat" && <ArrowUpRight aria-hidden="true" />}
            </Link>
          ))}
          <Button asChild variant="brand">
            <Link href="/career">
              {t.career}
            </Link>
          </Button>
        </div>
        <div className="sft-site-nav-tools">
          <Button
            variant="outline"
            aria-label={
              language === "it" ? "Leggi in inglese" : "Read in Italian"
            }
            onClick={() => setLanguage(language === "it" ? "en" : "it")}
            className="sft-site-language"
          >
            <span aria-hidden="true">{language === "it" ? "EN" : "IT"}</span>
            <span className="sr-only">
              {language === "it" ? "Read in English" : "Leggi in italiano"}
            </span>
          </Button>
          <Button
            ref={trigger}
            variant="ghost"
            size="icon"
            className="sft-site-menu-toggle"
            aria-label={
              language === "it" ? "Menu di navigazione" : "Navigation menu"
            }
            aria-expanded={open}
            aria-controls="sft-mobile-menu"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </nav>
      {open && (
        <div
          id="sft-mobile-menu"
          className="sft-site-mobile-menu"
          data-testid="mobile-menu"
        >
          <nav
            aria-label={
              language === "it" ? "Navigazione mobile" : "Mobile navigation"
            }
          >
            {sftDayActive && (
              <Link
                href="/sft-day"
                className="sft-site-sftday-link"
                aria-label={promo.navAria}
                aria-current={path === "/sft-day" ? "page" : undefined}
                onClick={() => {
                  setOpen(false);
                }}
              >
                <span className="sft-site-sftday-label">{promo.navLabel}</span>
                <span className="sft-site-sftday-date" aria-hidden="true">
                  {promo.navDate}
                </span>
              </Link>
            )}
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={item.href === "/boat" ? "sft-site-boat-link" : undefined}
                aria-current={path === item.href ? "page" : undefined}
                onClick={() => {
                  setOpen(false);
                }}
              >
                {item.label}
                {item.href === "/boat" && <ArrowUpRight aria-hidden="true" />}
              </Link>
            ))}
            <Button asChild variant="brand">
              <Link
                href="/career"
                onClick={() => {
                  setOpen(false);
                }}
              >
                {t.career}
              </Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}
