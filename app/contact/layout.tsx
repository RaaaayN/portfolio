import { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

const description = "Contacter Rayan Barreddine, ingénieur IA et data : email, téléphone, LinkedIn, GitHub, CV en français ou en anglais.";

export const metadata: Metadata = {
  title: "Contact",
  description,
  alternates: { canonical: "/contact" },
  openGraph: { title: "Contacter Rayan Barreddine", description, url: `${SITE_URL}/contact` },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
