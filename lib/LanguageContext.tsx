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

// Storage can throw (blocked cookies, some private modes): the language choice is a convenience, never a crash
function readSaved(): string | null {
  try {
    return localStorage.getItem("language");
  } catch {
    return null;
  }
}
function save(language: Language) {
  try {
    localStorage.setItem("language", language);
  } catch {}
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("fr");
  const pathname = usePathname();

  // Saved choice first, otherwise the browser's language (anything but French gets English)
  useEffect(() => {
    const saved = readSaved();
    if (saved === "en" || saved === "fr") setLanguage(saved);
    else if (!navigator.language.toLowerCase().startsWith("fr")) setLanguage("en");
  }, []);

  const toggleLanguage = () => {
    const next = language === "fr" ? "en" : "fr";
    setLanguage(next);
    save(next);
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Next writes the (French) route title whenever it likes; in English mode, put ours back each time
  // and remember the latest French one so switching back restores the right page's title.
  useEffect(() => {
    const title = language === "en" ? englishTitle(pathname) : null;
    if (!title) return;
    let french = document.title;
    const apply = () => {
      if (document.title === title) return;
      french = document.title;
      document.title = title;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => {
      // Next may have just written the new route's title; that record is still queued, and disconnect() drops it
      if (observer.takeRecords().length && document.title !== title) french = document.title;
      observer.disconnect();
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
