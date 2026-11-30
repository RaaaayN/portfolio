"use client";

import { Download } from "lucide-react";
import clsx from "clsx";

interface PdfViewerProps {
  src: string;
  title: string;
  className?: string;
  height?: number;
  downloadLabel?: string;
}

export function PdfViewer({ src, title, className, height = 600, downloadLabel = "Télécharger le PDF" }: PdfViewerProps) {
  return (
    <div className={clsx("w-full overflow-hidden rounded-md border border-rule bg-white", className)}>
      <iframe src={`${src}#toolbar=0&navpanes=0&scrollbar=0`} title={title} className="w-full" style={{ height }} />
      <div className="flex items-center justify-between gap-4 border-t border-rule bg-paper px-4 py-3 text-[15px]">
        <p className="truncate text-graphite">{title}</p>
        <a href={src} target="_blank" rel="noopener noreferrer" className="link inline-flex shrink-0 items-center gap-2 font-medium">
          <Download className="h-4 w-4" aria-hidden />
          {downloadLabel}
        </a>
      </div>
    </div>
  );
}
