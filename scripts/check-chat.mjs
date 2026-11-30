// Chat checks. Link extraction runs offline; the API part needs a running server:
//   npm run dev            (in another terminal)
//   npm run check:chat     (or: node scripts/check-chat.mjs http://localhost:3107)
// Requires Node ≥ 22.18 to import the .ts module directly.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { generateSmartButtons } from "../lib/smartButtons.ts";

// 1. Link buttons must not swallow punctuation or Markdown around a URL
const repo = "https://github.com/RaaaayN/werewolf-llm";
for (const text of [`Son code : ${repo}.`, `Voir ${repo}, ou le site.`, `(${repo})`, `**${repo}**`]) {
  assert.deepEqual(generateSmartButtons(text).map((b) => b.href), [repo], `bad link in: ${text}`);
}
assert.equal(generateSmartButtons("[REDIRECT:contact]", "en")[0].text, "Contact page");

// 2. "How do I contact him?" must give the email, not the best search hit
// (the fallback used to answer with a random project). Holds with or without a Gemini key.
const base = process.argv[2] ?? "http://localhost:3000";
const { contact } = JSON.parse(await readFile(new URL("../data/user_profile_rayan.json", import.meta.url), "utf8"));

const ask = async (message, language) => {
  const res = await fetch(`${base}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, language }),
  });
  assert.equal(res.status, 200, `${base}/api/chat answered ${res.status}`);
  return (await res.json()).message;
};

for (const [question, language] of [["Comment le contacter ?", "fr"], ["How can I contact him?", "en"]]) {
  const reply = await ask(question, language);
  assert.ok(reply.includes(contact.email), `${language} "${question}" should give the email, got: ${reply.slice(0, 120)}`);
}

console.log("chat checks passed");
