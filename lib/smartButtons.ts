// Turns [REDIRECT:page] markers and URLs in a chat answer into link buttons
export interface SmartButton {
  text: string;
  href: string;
}

type Lang = "fr" | "en";

const PAGES: Record<string, { href: string; fr: string; en: string }> = {
  contact: { href: "/contact", fr: "Page contact", en: "Contact page" },
  projects: { href: "/projects", fr: "Voir les projets", en: "See projects" },
  about: { href: "/about", fr: "Voir le parcours", en: "See background" },
  home: { href: "/", fr: "Accueil", en: "Home" },
};

export function generateSmartButtons(text: string, lang: Lang = "fr"): SmartButton[] {
  const redirects = [...text.matchAll(/\[REDIRECT:(\w+)\]/g)]
    .map((m) => PAGES[m[1].toLowerCase()])
    .filter(Boolean)
    .map((p) => ({ text: p[lang], href: p.href }));

  // Stop at spaces, brackets, quotes and Markdown, then drop sentence punctuation stuck to the end
  const urls = (text.match(/https?:\/\/[^\s()<>*"'`\]]+/g) ?? []).map((u) => u.replace(/[.,;:!?]+$/, "")).map((url) => ({
    href: url,
    text: url.includes("github.com")
      ? lang === "en" ? "Open on GitHub" : "Ouvrir sur GitHub"
      : lang === "en" ? "Open link" : "Ouvrir le lien",
  }));

  return [...redirects, ...urls];
}

export function cleanText(text: string): string {
  return text.replace(/\[REDIRECT:\w+\]/g, "").trim();
}
