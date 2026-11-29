"use client";

import Link from "next/link";
import { readProfile } from "@/lib/readProfile";
import { Container } from "@/components/Container";
import { CVDownload } from "@/components/CVDownload";
import { KnowledgeGraph } from "@/components/KnowledgeGraph";
import { Section } from "@/components/Section";
import { useLanguage } from "@/lib/LanguageContext";

const copy = {
  fr: {
    write: "Envoyer un message",
    experience: "Expériences",
    projects: "Projets",
    allProjects: (n: number) => `Voir les ${n} projets`,
    contact: "Contact",
    contactText: "Je réponds aux propositions de stage et aux questions sur mes projets.",
    chat: "Posez une question à mon assistant IA",
  },
  en: {
    write: "Send a message",
    experience: "Experience",
    projects: "Projects",
    allProjects: (n: number) => `See all ${n} projects`,
    contact: "Contact",
    contactText: "I answer internship offers and questions about my projects.",
    chat: "Ask my AI assistant a question",
  },
};

export default function Home() {
  const { language } = useLanguage();
  const profile = readProfile(language);
  const t = copy[language];
  const [role, ...titleRest] = profile.title.split("·").map((s) => s.trim());
  const current = profile.hero?.subtitle?.split("·")[0].trim();

  return (
    <Container>
      <section className="hero-grid pb-20 pt-12 lg:pt-16">
        <div style={{ gridArea: "intro" }}>
          <h1 className="text-[clamp(2.6rem,6vw,4.6rem)] font-bold leading-[0.98] tracking-[-0.035em]">
            {profile.name}
          </h1>
          <p className="mt-5 text-[1.55rem] font-medium leading-snug">{role}</p>
          {current && <p className="mt-1 text-balance text-[1.2rem] text-graphite">{current}</p>}
          <p className="mt-6 max-w-[46ch] text-[17px]">{profile.hero?.availability ?? titleRest.join(", ")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" className="btn-primary">
              {t.write}
            </Link>
            <CVDownload variant="outline" />
          </div>
        </div>

        <KnowledgeGraph profile={profile} language={language} />
      </section>

      <Section title={t.experience}>
        <ul className="divide-y divide-rule/70">
          {profile.experience.map((e, i) => (
            <li key={i}>
              <Link href="/about#experience" className="group grid gap-1 py-4 sm:grid-cols-[1fr_auto] sm:gap-6">
                <span className="flex items-baseline gap-3">
                  <span className="dot translate-y-[-1px] bg-exp" />
                  <span>
                    <span className="font-semibold group-hover:underline group-hover:underline-offset-4">{e.company}</span>
                    <span className="text-graphite">, {e.title}</span>
                  </span>
                </span>
                <span className="pl-[22px] text-[15px] text-graphite sm:pl-0">{e.period}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title={t.projects}
        aside={<Link href="/projects" className="link mt-2 inline-block text-[15px] text-graphite">{t.allProjects(profile.projects.length)}</Link>}
      >
        <ul className="divide-y divide-rule/70">
          {profile.projects.filter((p) => p.featured).map((p) => (
            <li key={p.id}>
              <Link href={`/projects/${p.id}`} className="group grid gap-1 py-4 sm:grid-cols-[1fr_auto] sm:gap-6">
                <span className="flex items-baseline gap-3">
                  <span className="dot translate-y-[-1px] bg-proj" />
                  <span>
                    <span className="font-semibold group-hover:underline group-hover:underline-offset-4">{p.title}</span>
                    <span className="block text-[15px] text-graphite">{p.technologies.slice(0, 4).join(", ")}</span>
                  </span>
                </span>
                <span className="pl-[22px] text-[15px] text-graphite sm:pl-0">{p.period}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={t.contact}>
        <div>
          <p className="max-w-[50ch] text-graphite">{t.contactText}</p>
          <a href={`mailto:${profile.contact.email}`} className="link mt-4 inline-block break-all text-[clamp(1.5rem,3.4vw,2.4rem)] font-bold tracking-tight">
            {profile.contact.email}
          </a>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
            <a href={profile.contact.linkedin} target="_blank" rel="noopener noreferrer" className="link">LinkedIn</a>
            <a href={profile.contact.github} target="_blank" rel="noopener noreferrer" className="link">GitHub</a>
            <Link href="/chat" className="link">{t.chat}</Link>
          </div>
        </div>
      </Section>
    </Container>
  );
}
