"use client";

import { readProfile } from "@/lib/readProfile";
import { useLanguage } from "@/lib/LanguageContext";
import { Container } from "./Container";

export function Footer() {
  const { language } = useLanguage();
  const profile = readProfile(language);

  return (
    <footer className="mt-24 border-t border-rule">
      <Container>
        <div className="flex flex-col gap-3 py-8 text-[15px] text-graphite sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a href={`mailto:${profile.contact.email}`} className="hover:text-ink">
              {profile.contact.email}
            </a>
            <a href={profile.contact.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
              LinkedIn
            </a>
            <a href={profile.contact.github} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
              GitHub
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
