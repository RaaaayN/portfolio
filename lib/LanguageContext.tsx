"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { readProfile } from "@/lib/readProfile";

type Language = "fr" | "en";

interface LanguageContextValue {
  language: Language;
  toggleLanguage: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: "fr",
  toggleLanguage: () => {},
});

// Server metadata is French only; in English mode the tab title is swapped client-side.
// ponytail: client-side only, crawlers still see French. Real fix is /en routes.
function englishTitle(pathname: string): string | null {
  const suffix = "Rayan Barreddine";
  if (pathname === "/") return `${suffix} — AI & Data Engineer | Portfolio`;
  const project = pathname.match(/^\/projects\/([^/]+)$/)?.[1];
  if (project) {
    const p = readProfile("en").projects.find((x) => x.id === project);
    return p ? `${p.title} — ${suffix}` : null;
  }
  const pages: Record<string, string> = {
    "/about": "Background",
    "/projects": "Projects",
    "/contact": "Contact",
    "/chat": "AI chat",
  };
  return pages[pathname] ? `${pages[pathname]} — ${suffix}` : null;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("fr");
  const pathname = usePathname();

  // Saved choice first, otherwise the browser's language (anything but French gets English)
  useEffect(() => {
    const saved = localStorage.getItem("language");
    if (saved === "en" || saved === "fr") setLanguage(saved);
    else if (!navigator.language.toLowerCase().startsWith("fr")) setLanguage("en");
  }, []);

  const toggleLanguage = () =>
    setLanguage((prev) => {
      const next = prev === "fr" ? "en" : "fr";
      localStorage.setItem("language", next);
      return next;
    });

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const title = language === "en" ? englishTitle(pathname) : null;
    if (!title) return;
    const french = document.title;
    document.title = title;
    return () => {
      document.title = french;
    };
  }, [language, pathname]);

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
