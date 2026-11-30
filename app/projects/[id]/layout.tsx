import { Metadata } from "next";
import { readProfile } from "@/lib/readProfile";
import { SITE_URL } from "@/lib/site";

type Props = { params: { id: string }; children: React.ReactNode };

// Only the projects listed in the profile exist; any other id is a real 404
export const dynamicParams = false;

export function generateStaticParams() {
  return readProfile().projects.map((p) => ({ id: p.id }));
}

const findProject = (id: string) => readProfile().projects.find((p) => p.id === id);
const summary = (d: string | string[]) => (Array.isArray(d) ? d.join(" ") : d);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = findProject(params.id);
  if (!project) return {};
  const description = summary(project.description);
  return {
    // Absolute: the "Projets" title of the parent layout would otherwise drop the root "| Rayan Barreddine" template
    title: { absolute: `${project.title} | Rayan Barreddine` },
    description,
    alternates: { canonical: `/projects/${project.id}` },
    openGraph: {
      title: `${project.title} | Rayan Barreddine`,
      description,
      url: `${SITE_URL}/projects/${project.id}`,
      // Dynamic segments don't inherit the root share image, so point to it explicitly
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Rayan Barreddine, ingénieur IA et data" }],
    },
  };
}

export default function ProjectLayout({ params, children }: Props) {
  const project = findProject(params.id);
  // Structured data so search engines know this page is a piece of software and who wrote it
  const jsonLd = project && {
    "@context": "https://schema.org",
    "@type": project.github ? "SoftwareSourceCode" : "CreativeWork",
    name: project.title,
    description: summary(project.description),
    url: `${SITE_URL}/projects/${project.id}`,
    ...(project.github && { codeRepository: project.github }),
    keywords: project.technologies.join(", "),
    inLanguage: "fr-FR",
    author: { "@id": `${SITE_URL}/#person` },
  };
  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      {children}
    </>
  );
}
