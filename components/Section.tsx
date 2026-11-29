import { ReactNode } from "react";

// Two-column band: heading on the left, content on the right
export function Section({ title, id, aside, children }: { title: string; id?: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="grid scroll-mt-20 gap-6 border-t border-rule py-14 md:grid-cols-[14rem_1fr]">
      <div>
        <h2 className="text-[1.55rem] font-bold">{title}</h2>
        {aside}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
