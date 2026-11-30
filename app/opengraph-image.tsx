import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Share preview for LinkedIn, Slack, X… inherited by every page that doesn't define its own
export const runtime = "nodejs";
export const alt = "Rayan Barreddine, ingénieur IA et data";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const avatar = await readFile(join(process.cwd(), "public/images/avatar.jpg"));
  const src = `data:image/jpeg;base64,${avatar.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "#EEF0EC", padding: "0 90px" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex", gap: 14, marginBottom: 36 }}>
            <div style={{ width: 22, height: 22, borderRadius: 11, background: "#1F4FD8" }} />
            <div style={{ width: 22, height: 22, borderRadius: 11, background: "#F2600C" }} />
            <div style={{ width: 22, height: 22, borderRadius: 11, border: "3px solid #1C1F24" }} />
          </div>
          <div style={{ fontSize: 88, fontWeight: 700, color: "#1C1F24", letterSpacing: -3, lineHeight: 1 }}>Rayan Barreddine</div>
          <div style={{ fontSize: 42, color: "#1C1F24", marginTop: 26 }}>Ingénieur IA & Data</div>
          <div style={{ fontSize: 30, color: "#5B6169", marginTop: 16, maxWidth: 640, lineHeight: 1.35 }}>
            Agents LLM, RAG, graphes de connaissances et machine learning en production
          </div>
        </div>
        <img src={src} width={300} height={300} style={{ borderRadius: 150, border: "4px solid #1C1F24" }} alt="" />
      </div>
    ),
    size,
  );
}
