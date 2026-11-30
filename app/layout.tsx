import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LanguageProvider } from "@/lib/LanguageContext";
import { readProfile } from "@/lib/readProfile";
import { SITE_URL } from "@/lib/site";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-sans" });

const profile = readProfile();
const DESCRIPTION =
  "Rayan Barreddine, étudiant ingénieur à l'UTC en IA et science des données : agents LLM, RAG, graphes de connaissances et machine learning mis en production. Ex-Histia (Station F, Paris).";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Rayan Barreddine — Ingénieur IA & Data | Portfolio",
    template: "%s | Rayan Barreddine",
  },
  description: DESCRIPTION,
  keywords: [
    "Rayan Barreddine",
    "Rayan B.",
    "Rayan Barreddine UTC",
    "Rayan Barreddine portfolio",
    "Rayan Barreddine ingénieur",
    "Rayan Barreddine IA",
    "Rayan Barreddine Data",
    "Rayan Barreddine AI",
    "Rayan Barreddine Histia",
    "Rayan Barreddine Paris",
    "Ingénieur IA Data",
    "Ingénieur Data IA",
    "Data Engineer Paris",
    "AI Engineer Paris",
    "ML Engineer",
    "LLM Engineer",
    "UTC Compiègne informatique",
    "Université de Technologie de Compiègne",
    "AI Researcher",
    "RAG systems",
    "LangChain",
    "LangGraph",
    "PydanticAI",
    "knowledge graph",
    "FalkorDB",
    "Histia Station F",
    "stage ingénieur IA 2027",
    "machine learning engineer",
    "portfolio ingénieur",
    "agents IA",
    "pipelines data",
    "ingénieur informatique UTC",
  ],
  authors: [
    {
      name: "Rayan Barreddine",
      url: "https://www.linkedin.com/in/rayan-barreddine/",
    },
  ],
  creator: "Rayan Barreddine",
  // The share image comes from app/opengraph-image.tsx (1200×630), inherited by every page
  openGraph: {
    type: "profile",
    locale: "fr_FR",
    url: SITE_URL,
    siteName: "Rayan Barreddine",
    title: "Rayan Barreddine — Ingénieur IA & Data",
    description: DESCRIPTION,
    firstName: "Rayan",
    lastName: "Barreddine",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rayan Barreddine — Ingénieur IA & Data",
    description: DESCRIPTION,
  },
  // Set GOOGLE_SITE_VERIFICATION in Vercel to verify the site in Google Search Console
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  // English is a client-side switch on the same URL, so there is no separate English page to declare
  alternates: {
    canonical: "/",
  },
};

// Structured data: a profile page about one person (Google "ProfilePage"), plus the site itself
const person = {
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: profile.name,
  url: SITE_URL,
  image: `${SITE_URL}/images/1.png`,
  email: `mailto:${profile.contact.email}`,
  jobTitle: "Ingénieur IA & Data",
  description: DESCRIPTION,
  sameAs: [profile.contact.linkedin, profile.contact.github],
  address: { "@type": "PostalAddress", addressLocality: "Paris", addressCountry: "FR" },
  alumniOf: [
    {
      "@type": "CollegeOrUniversity",
      name: "Université de Technologie de Compiègne",
      alternateName: "UTC",
      url: "https://www.utc.fr",
    },
    { "@type": "CollegeOrUniversity", name: "Technische Universität Ilmenau", url: "https://www.tu-ilmenau.de" },
  ],
  knowsLanguage: ["fr", "en", "de"],
  knowsAbout: [
    "Intelligence artificielle",
    "Machine learning",
    "Large language models",
    "Retrieval-augmented generation (RAG)",
    "Agents IA",
    "Graphes de connaissances",
    "Data engineering",
    "Python",
    "PyTorch",
    "XGBoost",
    "FastAPI",
    "Docker",
    "Kubernetes",
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: profile.name, inLanguage: "fr-FR" },
    { "@type": "ProfilePage", "@id": `${SITE_URL}/#profile`, url: SITE_URL, mainEntity: person, isPartOf: { "@id": `${SITE_URL}/#website` } },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${sans.variable} font-sans bg-paper text-ink`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LanguageProvider>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
