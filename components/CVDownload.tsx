"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download } from "lucide-react";
import { readProfile } from "@/lib/readProfile";
import { useLanguage } from "@/lib/LanguageContext";

interface CVDownloadProps {
  variant?: "default" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
  className?: string;
}

const variantClasses = {
  default: "btn-primary",
  outline: "btn-secondary",
  ghost: "text-[15px] text-graphite hover:text-ink",
};

// Each language file points to its own PDF
const versions = [
  { lang: "fr" as const, label: "Français", path: readProfile("fr").cv_path },
  { lang: "en" as const, label: "English", path: readProfile("en").cv_path },
];

// Opens a small list to pick the French or English PDF
export function CVDownload({ variant = "default", showIcon = true, className = "" }: CVDownloadProps) {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const label = variant === "ghost" ? "CV" : language === "fr" ? "Télécharger le CV" : "Download resume";

  // Close on Escape or on a click outside
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // The visitor's current language comes first
  const ordered = [...versions].sort((a, b) => Number(b.lang === language) - Number(a.lang === language));

  return (
    <div ref={boxRef} className={`relative inline-block ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`${variantClasses[variant]} inline-flex items-center gap-2`}
      >
        {showIcon && <Download className="h-4 w-4" aria-hidden />}
        {label}
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <ul
          className={`absolute top-full z-30 mt-2 min-w-[13rem] rounded-md border border-rule bg-paper py-1 ${
            variant === "ghost" ? "right-0" : "left-0"
          }`}
        >
          {ordered.map((v) => (
            <li key={v.lang}>
              <a
                href={v.path}
                download
                lang={v.lang}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between gap-6 px-4 py-2.5 text-[15px] text-ink hover:bg-paper-deep"
              >
                {v.label}
                <span className="text-[13px] text-graphite">PDF</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
