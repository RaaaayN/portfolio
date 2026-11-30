import { Metadata } from "next";
import { readProfile } from "@/lib/readProfile";

type Props = { params: { id: string }; children: React.ReactNode };

// Only listed certificates exist; any other id is a real 404
export const dynamicParams = false;

export function generateStaticParams() {
  return (readProfile().certifications ?? []).map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cert = readProfile().certifications?.find((c) => c.id === params.id);
  // A page that only embeds a PDF adds nothing to search results: keep it out of the index
  return {
    title: cert?.title ?? "Certificat",
    robots: { index: false, follow: true },
    alternates: { canonical: `/certifications/${params.id}` },
  };
}

export default function CertificationLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
