import { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

const description =
  "Parcours de Rayan Barreddine : ingénieur IA chez Histia (Station F), étudiant ingénieur UTC en IA et science des données, semestre Erasmus à la TU Ilmenau. Compétences, certifications et langues.";

export const metadata: Metadata = {
  title: "Parcours",
  description,
  alternates: { canonical: "/about" },
  openGraph: { title: "Parcours de Rayan Barreddine", description, url: `${SITE_URL}/about` },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
