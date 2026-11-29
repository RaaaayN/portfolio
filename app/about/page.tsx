"use client";

import Image from "next/image";
import Link from "next/link";
import { readProfile } from "@/lib/readProfile";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { Timeline } from "@/components/Timeline";
import { CVDownload } from "@/components/CVDownload";
import { useLanguage } from "@/lib/LanguageContext";

const copy = {
  fr: {
    title: "Parcours",
    experience: "Expériences",
    education: "Formation",
    skills: "Compétences",
    certifications: "Certifications",
    languages: "Langues",
    hobbies: "En dehors du code",
    result: "Résultat :",
    viewImage: "Voir la photo",
    closeImage: "Fermer la photo",
    remote: "À distance",
    viewCert: "Voir le certificat",
    write: "Envoyer un message",
  },
  en: {
    title: "Background",
    experience: "Experience",
    education: "Education",
    skills: "Skills",
    certifications: "Certifications",
    languages: "Languages",
    hobbies: "Outside of code",
    result: "Result:",
    viewImage: "View photo",
    closeImage: "Close photo",
    remote: "Remote",
    viewCert: "View certificate",
    write: "Send a message",
  },
};

export default function AboutPage() {
  const { language } = useLanguage();
  const profile = readProfile(language);
  const t = copy[language];
  const timelineLabels = { resultLabel: t.result, viewImageLabel: t.viewImage, closeImageLabel: t.closeImage, remoteLabel: t.remote };

  return (
    <Container>
      <header className="grid gap-8 pb-14 pt-12 md:grid-cols-[14rem_1fr] lg:pt-16">
        {profile.photo_path && (
          <Image
            src={profile.photo_path}
            alt={profile.name}
            width={224}
            height={224}
            priority
            className="h-40 w-40 rounded-md object-cover md:h-56 md:w-56"
          />
        )}
        <div>
          <h1 className="text-[clamp(2.4rem,5vw,3.8rem)] font-bold leading-none tracking-[-0.03em]">{t.title}</h1>
          <p className="mt-6 max-w-[62ch] whitespace-pre-line text-[1.15rem] leading-relaxed">{profile.about}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" className="btn-primary">{t.write}</Link>
            <CVDownload variant="outline" />
          </div>
        </div>
      </header>

      <Section id="experience" title={t.experience}>
        <Timeline items={profile.experience} marker="bg-exp" {...timelineLabels} />
      </Section>

      <Section title={t.education}>
        <Timeline items={profile.education} {...timelineLabels} />
      </Section>

      <Section title={t.skills}>
        <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {profile.skills.map((skill) => (
            <div key={skill.category}>
              <h3 className="text-[1.2rem] font-semibold">{skill.category}</h3>
              {skill.description && <p className="mt-2 text-[15px] text-graphite">{skill.description}</p>}
              <p className="mt-3 text-[15px]">{skill.technologies.join(", ")}</p>
            </div>
          ))}
        </div>
      </Section>

      {profile.certifications && profile.certifications.length > 0 && (
        <Section title={t.certifications}>
          <ul className="divide-y divide-rule/70">
            {profile.certifications.map((c) => (
              <li key={c.id} className="flex flex-col gap-1 py-4 first:pt-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                <span>
                  <span className="font-semibold">{c.title}</span>
                  {c.issuer && <span className="text-graphite">, {c.issuer}</span>}
                </span>
                {c.pdf && (
                  <Link href={`/certifications/${c.id}`} className="link shrink-0 text-[15px]">
                    {t.viewCert}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {profile.languages && profile.languages.length > 0 && (
        <Section title={t.languages}>
          <dl className="grid max-w-md grid-cols-[auto_1fr] gap-x-10 gap-y-2">
            {profile.languages.map((l) => (
              <div key={l.language} className="contents">
                <dt className="font-semibold">{l.language}</dt>
                <dd className="text-graphite">{l.level}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {profile.hobbies && profile.hobbies.length > 0 && (
        <Section title={t.hobbies}>
          <p>{profile.hobbies.join(", ")}.</p>
        </Section>
      )}
    </Container>
  );
}
