import { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

const description =
  "Projets de Rayan Barreddine : agents LLM, RAG, machine learning explicable, text-to-SQL et data engineering, avec le code, les métriques et les résultats.";

export const metadata: Metadata = {
  title: "Projets",
  description,
  alternates: { canonical: "/projects" },
  openGraph: { title: "Projets de Rayan Barreddine", description, url: `${SITE_URL}/projects` },
};

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
