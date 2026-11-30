"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { readProfile } from "@/lib/readProfile";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { PdfViewer } from "@/components/PdfViewer";
import { useLanguage } from "@/lib/LanguageContext";

const copy = {
  fr: {
    back: "Tous les projets",
    stack: "Stack",
    details: "Détail",
    video: "Démonstration",
    photos: "Images",
    report: "Rapport",
    download: "Télécharger le PDF",
    code: "Code source",
    live: "Voir en ligne",
    notFound: "Ce projet n'existe pas ou a été renommé.",
    next: "Projet suivant",
  },
  en: {
    back: "All projects",
    stack: "Stack",
    details: "Details",
    video: "Demo",
    photos: "Images",
    report: "Report",
    download: "Download PDF",
    code: "Source code",
    live: "View live",
    notFound: "This project doesn't exist or was renamed.",
    next: "Next project",
  },
};

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const { language } = useLanguage();
  const profile = readProfile(language);
  const t = copy[language];
  const i = profile.projects.findIndex((p) => p.id === params?.id);
  const project = profile.projects[i];

  if (!project) {
    return (
      <Container className="py-16">
        <p>{t.notFound}</p>
        <Link href="/projects" className="link mt-4 inline-block">{t.back}</Link>
      </Container>
    );
  }

  const next = profile.projects[(i + 1) % profile.projects.length];
  const videoId = project.video?.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)?.[1];
  const photos = project.photos.filter((src) => !src.includes("placeholder"));

  return (
    <Container>
      <header className="pb-12 pt-10 lg:pt-14">
        <Link href="/projects" className="link text-[15px] text-graphite">{t.back}</Link>
        <p className="mt-8 flex items-center gap-3 text-[15px] text-graphite">
          <span className="dot bg-proj" />
          {[project.period, project.location].filter(Boolean).join(", ")}
        </p>
        <h1 className="mt-3 max-w-[22ch] text-[clamp(2.2rem,4.6vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.03em]">
          {project.title}
        </h1>
        <div className="mt-6 max-w-[64ch] space-y-3 text-[1.15rem] leading-relaxed">
          {(Array.isArray(project.description) ? project.description : [project.description]).map((line, k) => (
            <p key={k}>{line}</p>
          ))}
        </div>
        {(project.github || project.live) && (
          <div className="mt-8 flex flex-wrap gap-3">
            {project.live && <a href={project.live} target="_blank" rel="noopener noreferrer" className="btn-primary">{t.live}</a>}
            {project.github && <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn-secondary">{t.code}</a>}
          </div>
        )}
      </header>

      <Section title={t.stack}>
        <p>{project.technologies.join(", ")}</p>
      </Section>

      <Section title={t.details}>
        {Array.isArray(project.details) ? (
          <ul className="max-w-[68ch] list-disc space-y-2.5 pl-5 marker:text-graphite">
            {project.details.map((line: string, k: number) => (
              <li key={k} className="whitespace-pre-line">{line}</li>
            ))}
          </ul>
        ) : (
          <p className="max-w-[68ch] whitespace-pre-line">{project.details}</p>
        )}
      </Section>

      {photos.length > 0 && (
        <Section title={t.photos}>
          <div className="grid gap-4 sm:grid-cols-2">
            {photos.map((src, k) => (
              <Image key={src} src={src} alt={`${project.title}, image ${k + 1}`} width={900} height={560} className="h-auto w-full rounded-md border border-rule" />
            ))}
          </div>
        </Section>
      )}

      {videoId && (
        <Section title={t.video}>
          <div className="aspect-video overflow-hidden rounded-md border border-rule">
            <iframe
              src={`https://www.youtube.com/embed/${videoId}`}
              title={`${t.video}: ${project.title}`}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </Section>
      )}

      {project.report && (
        <Section title={t.report}>
          <PdfViewer src={project.report} title={`${project.title}, ${t.report.toLowerCase()}`} downloadLabel={t.download} />
        </Section>
      )}

      <div className="border-t border-rule pt-10 md:pl-[15.5rem]">
        <p className="text-[15px] text-graphite">{t.next}</p>
        <Link href={`/projects/${next.id}`} className="mt-1 inline-block text-[1.55rem] font-bold hover:underline hover:underline-offset-4">
          {next.title}
        </Link>
      </div>
    </Container>
  );
}
