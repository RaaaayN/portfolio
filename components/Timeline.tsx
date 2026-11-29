"use client";

import { useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";

interface SubRole {
  title: string;
  type: string;
  period: string;
  remote?: boolean;
}

interface TimelineItem {
  title: string;
  company?: string;
  location?: string;
  period: string;
  subRoles?: SubRole[];
  description: string | string[];
  technologies?: string[];
  result?: string;
  photo_path?: string;
  image_path?: string;
  image_caption?: string;
  featured?: boolean;
}

interface TimelineProps {
  items: TimelineItem[];
  resultLabel?: string;
  viewImageLabel?: string;
  closeImageLabel?: string;
  featuredLabel?: string;
  remoteLabel?: string;
  /** Tailwind class for the marker dot; matches the colors used in the home graph */
  marker?: string;
}

export function Timeline({
  items,
  resultLabel = "Résultat :",
  viewImageLabel = "Voir la photo",
  closeImageLabel = "Fermer la photo",
  remoteLabel = "À distance",
  marker,
}: TimelineProps) {
  const [activeImage, setActiveImage] = useState<{ src: string; alt: string; caption?: string } | null>(null);

  return (
    <>
      <ol className="divide-y divide-rule/70">
        {items.map((item, index) => {
          const altText = item.company ? `${item.title}, ${item.company}` : item.title;
          return (
            <li key={index} className="grid gap-4 py-7 first:pt-0 sm:grid-cols-[3rem_1fr]">
              <div className="hidden sm:block">
                {item.photo_path && (
                  <Image
                    src={item.photo_path}
                    alt={`Logo ${item.company || item.title}`}
                    width={48}
                    height={48}
                    className="h-12 w-12 rounded-md border border-rule bg-white object-contain"
                  />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                  <h3 className="flex items-baseline gap-2.5 text-[1.2rem] font-semibold">
                    {marker && <span className={`dot translate-y-[-2px] ${marker}`} />}
                    {item.company ?? item.title}
                  </h3>
                  <span className="shrink-0 text-[15px] text-graphite">{item.period}</span>
                </div>
                <p className="mt-1 text-graphite">
                  {item.company ? item.title : null}
                  {item.company && item.location ? ", " : null}
                  {item.location}
                </p>

                {item.subRoles && item.subRoles.length > 0 && (
                  <ul className="mt-3 space-y-1 text-[15px]">
                    {item.subRoles.map((role, i) => (
                      <li key={i} className="text-graphite">
                        <span className="text-ink">{role.title}</span>, {role.type.toLowerCase()}
                        {role.remote && `, ${remoteLabel.toLowerCase()}`}
                        <span className="ml-2">{role.period}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {Array.isArray(item.description) ? (
                  <ul className="mt-4 max-w-[68ch] list-disc space-y-1.5 pl-5 marker:text-graphite">
                    {item.description.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 max-w-[68ch] whitespace-pre-line">{item.description}</p>
                )}

                {item.result && (
                  <p className="mt-4 max-w-[68ch] whitespace-pre-line border-l-2 border-exp pl-4">
                    <span className="font-semibold">{resultLabel}</span> {item.result}
                  </p>
                )}

                {item.technologies && item.technologies.length > 0 && (
                  <p className="mt-4 text-[15px] text-graphite">{item.technologies.join(", ")}</p>
                )}

                {item.image_path && (
                  <button
                    type="button"
                    onClick={() => setActiveImage({ src: item.image_path!, alt: altText, caption: item.image_caption })}
                    className="link mt-3 text-[15px]"
                  >
                    {viewImageLabel}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeImage.caption || activeImage.alt}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4"
          onClick={() => setActiveImage(null)}
        >
          <div className="relative w-full max-w-4xl overflow-hidden rounded-md bg-paper" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setActiveImage(null)}
              className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-md bg-paper text-ink"
              aria-label={closeImageLabel}
              autoFocus
            >
              <X className="h-5 w-5" />
            </button>
            <div className="relative h-[60vh] min-h-[320px] w-full bg-paper-deep">
              <Image src={activeImage.src} alt={activeImage.alt} fill className="object-contain" sizes="(max-width: 768px) 100vw, 60vw" priority />
            </div>
            <p className="border-t border-rule p-4 text-[15px]">{activeImage.caption || activeImage.alt}</p>
          </div>
        </div>
      )}
    </>
  );
}
