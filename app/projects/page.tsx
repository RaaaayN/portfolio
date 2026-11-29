"use client";

import Link from "next/link";
import { readProfile } from "@/lib/readProfile";
import { Container } from "@/components/Container";
import { useLanguage } from "@/lib/LanguageContext";

const copy = {
  fr: {
    title: "Projets",
    intro: "Projets d'école et projets personnels, du moteur de recherche aux agents LLM. Chaque fiche détaille l'approche, la stack et les résultats.",
    details: "Lire le détail",
    code: "Code source",
    live: "Voir en ligne",
    github: "Tout mon code est sur GitHub",
  },
  en: {
    title: "Projects",
    intro: "School and personal projects, from a search engine to LLM agents. Each page covers the approach, the stack and the results.",
    details: "Read more",
    code: "Source code",
    live: "View live",
    github: "All my code is on GitHub",
  },
};

export default function ProjectsPage() {
  const { language } = useLanguage();
  const profile = readProfile(language);
  const t = copy[language];

  return (
    <Container>
      <header className="pb-12 pt-12 lg:pt-16">
        <h1 className="text-[clamp(2.4rem,5vw,3.8rem)] font-bold leading-none tracking-[-0.03em]">{t.title}</h1>
        <p className="mt-5 max-w-[58ch] text-[1.15rem] text-graphite">{t.intro}</p>
      </header>

      <ol>
        {[...profile.projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)).map((p) => (
          <li key={p.id} className="grid gap-3 border-t border-rule py-10 md:grid-cols-[14rem_1fr] md:gap-6">
            <p className="text-[15px] text-graphite">
              {p.period}
              {p.location && <span className="block">{p.location}</span>}
            </p>
            <div className="min-w-0">
              <h2 className="flex items-baseline gap-3 text-[1.55rem] font-bold">
                <span className="dot translate-y-[-3px] bg-proj" />
                <Link href={`/projects/${p.id}`} className="hover:underline hover:underline-offset-4">
                  {p.title}
                </Link>
              </h2>
              <div className="mt-3 max-w-[66ch] space-y-2">
                {(Array.isArray(p.description) ? p.description : [p.description]).map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
              <p className="mt-4 text-[15px] text-graphite">{p.technologies.join(", ")}</p>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-medium">
                <Link href={`/projects/${p.id}`} className="link">{t.details}</Link>
                {p.github && <a href={p.github} target="_blank" rel="noopener noreferrer" className="link">{t.code}</a>}
                {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" className="link">{t.live}</a>}
              </div>
            </div>
          </li>
        ))}
      </ol>

      <p className="border-t border-rule pt-10 md:pl-[15.5rem]">
        <a href={profile.contact.github} target="_blank" rel="noopener noreferrer" className="link font-medium">
          {t.github}
        </a>
      </p>
    </Container>
  );
}
