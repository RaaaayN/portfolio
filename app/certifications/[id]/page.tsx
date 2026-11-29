"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/Container";
import { PdfViewer } from "@/components/PdfViewer";
import { readProfile } from "@/lib/readProfile";
import { useLanguage } from "@/lib/LanguageContext";

const copy = {
  fr: {
    back: "Retour au parcours",
    title: "Certificat",
    missing: "Aucun fichier n'est associé à ce certificat.",
    notFound: "Ce certificat n'existe pas.",
    download: "Télécharger le PDF",
  },
  en: {
    back: "Back to background",
    title: "Certificate",
    missing: "No file is attached to this certificate.",
    notFound: "This certificate doesn't exist.",
    download: "Download PDF",
  },
};

export default function CertificationPage() {
  const params = useParams<{ id: string }>();
  const { language } = useLanguage();
  const profile = readProfile(language);
  const t = copy[language];
  const certification = profile.certifications?.find((cert) => cert.id === params?.id);

  return (
    <Container className="pb-8 pt-10 lg:pt-14">
      <Link href="/about" className="link text-[15px] text-graphite">{t.back}</Link>
      {!certification ? (
        <p className="mt-8">{t.notFound}</p>
      ) : (
        <>
          <h1 className="mt-8 text-[clamp(2rem,4vw,3rem)] font-bold leading-tight tracking-[-0.03em]">{certification.title}</h1>
          {certification.issuer && <p className="mt-2 text-graphite">{certification.issuer}</p>}
          <div className="mt-10">
            {certification.pdf ? (
              <PdfViewer src={certification.pdf} title={`${certification.title}, ${t.title.toLowerCase()}`} downloadLabel={t.download} />
            ) : (
              <p>{t.missing}</p>
            )}
          </div>
        </>
      )}
    </Container>
  );
}
