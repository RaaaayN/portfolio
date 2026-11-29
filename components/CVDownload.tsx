"use client";

import { Download } from "lucide-react";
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

export function CVDownload({ variant = "default", showIcon = true, className = "" }: CVDownloadProps) {
  const { language } = useLanguage();
  const profile = readProfile(language);
  const label = variant === "ghost" ? "CV" : language === "fr" ? "Télécharger le CV" : "Download resume";

  return (
    <a
      href={profile.cv_path}
      download
      className={`${variantClasses[variant]} inline-flex items-center gap-2 ${className}`}
    >
      {showIcon && <Download className="h-4 w-4" aria-hidden />}
      {label}
    </a>
  );
}
