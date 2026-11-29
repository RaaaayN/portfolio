"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Container } from "./Container";
import { CVDownload } from "./CVDownload";
import { readProfile } from "@/lib/readProfile";
import { useLanguage } from "@/lib/LanguageContext";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { language, toggleLanguage } = useLanguage();
  const profile = readProfile(language);
  const pathname = usePathname();

  const navigation = {
    fr: [
      { name: "Parcours", href: "/about" },
      { name: "Projets", href: "/projects" },
      { name: "Chat IA", href: "/chat" },
      { name: "Contact", href: "/contact" },
    ],
    en: [
      { name: "Background", href: "/about" },
      { name: "Projects", href: "/projects" },
      { name: "AI chat", href: "/chat" },
      { name: "Contact", href: "/contact" },
    ],
  }[language];

  const switchLabel = language === "fr" ? "Switch to English" : "Passer en français";
  const isActive = (href: string) => pathname.startsWith(href);

  const linkClass = (href: string) =>
    `text-[15px] transition-colors ${
      isActive(href)
        ? "text-ink underline decoration-2 underline-offset-[6px]"
        : "text-graphite hover:text-ink"
    }`;

  return (
    <nav className="sticky top-0 z-50 border-b border-rule bg-paper/95 backdrop-blur">
      <Container>
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="text-[17px] font-bold tracking-tight text-ink">
            {profile.name}
          </Link>

          <div className="hidden items-center gap-7 md:flex">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href as any} className={linkClass(item.href)}>
                {item.name}
              </Link>
            ))}
            <CVDownload variant="ghost" size="sm" showIcon={false} />
            <button
              onClick={toggleLanguage}
              aria-label={switchLabel}
              className="rounded-md border border-rule px-2.5 py-1 text-[13px] font-medium text-graphite hover:border-ink hover:text-ink"
            >
              {language === "fr" ? "EN" : "FR"}
            </button>
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-label={
              language === "fr" ? (isOpen ? "Fermer le menu" : "Ouvrir le menu") : isOpen ? "Close menu" : "Open menu"
            }
            className="-mr-2 p-2 text-ink md:hidden"
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {isOpen && (
          <div className="flex flex-col gap-4 border-t border-rule py-5 md:hidden">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href as any}
                className={linkClass(item.href)}
                onClick={() => setIsOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            <div className="flex items-center gap-4 pt-2">
              <CVDownload variant="outline" size="sm" />
              <button
                onClick={() => {
                  toggleLanguage();
                  setIsOpen(false);
                }}
                aria-label={switchLabel}
                className="rounded-md border border-rule px-3 py-2 text-[13px] font-medium text-graphite"
              >
                {language === "fr" ? "EN" : "FR"}
              </button>
            </div>
          </div>
        )}
      </Container>
    </nav>
  );
}
