"use client";

import { SmartButton } from "@/lib/smartButtons";

interface SmartButtonsProps {
  buttons: SmartButton[];
  className?: string;
}

export function SmartButtons({ buttons, className = "" }: SmartButtonsProps) {
  if (buttons.length === 0) return null;

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {buttons.map((button, index) => {
        const external = button.href.startsWith("http");
        return (
          <a
            key={index}
            href={button.href}
            target={external ? "_blank" : "_self"}
            rel={external ? "noopener noreferrer" : undefined}
            className="rounded-md border border-rule px-3 py-1.5 text-[14px] font-medium hover:border-ink"
          >
            {button.text}
          </a>
        );
      })}
    </div>
  );
}
