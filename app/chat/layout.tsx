import { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

const description = "Posez vos questions sur le parcours, les projets et les compétences de Rayan Barreddine à un assistant IA (RAG sur son profil).";

export const metadata: Metadata = {
  title: "Chat IA",
  description,
  alternates: { canonical: "/chat" },
  openGraph: { title: "Chat IA avec le profil de Rayan Barreddine", description, url: `${SITE_URL}/chat` },
};

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
