import { readProfile } from "@/lib/readProfile";
import { SITE_URL } from "@/lib/site";

// /llms.txt (llmstxt.org): a plain, factual summary of the site for AI assistants and crawlers.
// Generated from the English profile so it never drifts from the pages.
export const dynamic = "force-static";

const first = (d: string | string[]) => (Array.isArray(d) ? d[0] : d.split("\n")[0]);

export function GET() {
  const p = readProfile("en");
  const fr = readProfile("fr");
  const lines = [
    `# ${p.name}`,
    "",
    `> ${p.about}`,
    "",
    `- Website: ${SITE_URL} (French and English)`,
    `- Email: ${p.contact.email}`,
    `- LinkedIn: ${p.contact.linkedin}`,
    `- GitHub: ${p.contact.github}`,
    `- Resume: [English PDF](${SITE_URL}${p.cv_path}), [French PDF](${SITE_URL}${fr.cv_path})`,
    "",
    "## Experience",
    "",
    ...p.experience.map((e) => `- ${e.title}, ${e.company} (${e.period}): ${first(e.description)}`),
    "",
    "## Projects",
    "",
    ...p.projects.map(
      (pr) => `- [${pr.title}](${SITE_URL}/projects/${pr.id}): ${first(pr.description)}${pr.github ? ` Code: ${pr.github}` : ""}`,
    ),
    "",
    "## Education",
    "",
    ...p.education.map((e) => `- ${e.title}, ${e.company} (${e.period})`),
    "",
    "## Skills",
    "",
    ...p.skills.map((s) => `- ${s.category}: ${s.technologies.join(", ")}`),
    "",
    "## Languages",
    "",
    ...(p.languages ?? []).map((l) => `- ${l.language}: ${l.level}`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
