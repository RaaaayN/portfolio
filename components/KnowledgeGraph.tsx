"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { UserProfile } from "@/lib/readProfile";

type Kind = "exp" | "proj" | "tech";

interface Item {
  id: string;
  kind: "exp" | "proj";
  label: string;
  title: string;
  place?: string;
  period?: string;
  text: string;
  techs: string[];
  href: string;
}

interface GNode {
  id: string;
  kind: Kind;
  label: string;
  shared: boolean;
  item?: Item;
}

const first = (d: string | string[]) => (Array.isArray(d) ? d[0] : d.split("\n")[0]) ?? "";
// "Gemini 3.1 Flash-Lite" → "Gemini", "Pydantic AI" → "PydanticAI": same tool for this graph
const normTech = (t: string) => (t.startsWith("Gemini") ? "Gemini" : t.replace(/\s+AI$/, "AI"));

function buildGraph(profile: UserProfile) {
  const items: Item[] = [
    ...profile.experience.map((e, i) => ({
      id: `exp-${i}`,
      kind: "exp" as const,
      label: e.company ?? e.title,
      title: e.title,
      place: e.company,
      period: e.period,
      text: first(e.description),
      techs: e.technologies ?? [],
      href: "/about#experience",
    })),
    ...profile.projects.map((p) => ({
      id: `proj-${p.id}`,
      kind: "proj" as const,
      label: p.short ?? p.title,
      title: p.title,
      period: p.period,
      text: first(p.description),
      techs: p.technologies,
      href: `/projects/${p.id}`,
    })),
  ];

  const usage = new Map<string, string[]>();
  for (const it of items) {
    for (const t of new Set(it.techs.map(normTech))) usage.set(t, [...(usage.get(t) ?? []), it.id]);
  }

  const nodes: GNode[] = [
    ...items.map((it) => ({ id: it.id, kind: it.kind, label: it.label, shared: true, item: it })),
    ...[...usage.entries()].map(([t, ids]) => ({ id: `tech-${t}`, kind: "tech" as const, label: t, shared: ids.length > 1 })),
  ];
  const edges: [string, string][] = [...usage.entries()].flatMap(([t, ids]) => ids.map((id) => [id, `tech-${t}`] as [string, string]));
  return { nodes, edges, usage, items };
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Narrow screens: technology labels only appear around the selected point
const isCompact = (w: number) => w < 520;
const labelWidth = (nd: GNode) => nd.label.length * (nd.kind === "tech" ? 6.6 : 7.8) + 18;
// Put the label on the right unless it would run past the edge
const labelOnRight = (x: number, nd: GNode, w: number) => x + labelWidth(nd) < w - 4;

// ponytail: naive O(n²) force layout, run once per size. Fine for ~70 nodes; swap for d3-force past a few hundred.
function layout(nodes: GNode[], edges: [string, string][], w: number, h: number) {
  const rand = mulberry32(11);
  const idx = new Map(nodes.map((n, i) => [n.id, i]));
  const n = nodes.length;
  const x = new Float64Array(n);
  const y = new Float64Array(n);
  const q = nodes.map((nd) => (nd.kind !== "tech" ? 2.6 : nd.shared ? 1.3 : 0.5));
  const items = nodes.filter((nd) => nd.kind !== "tech");

  items.forEach((nd, k) => {
    const a = (k / items.length) * Math.PI * 2;
    x[idx.get(nd.id)!] = Math.cos(a) * 200;
    y[idx.get(nd.id)!] = Math.sin(a) * 200;
  });
  const links = edges.map(([a, b]) => [idx.get(a)!, idx.get(b)!]);
  const deg = new Array(n).fill(0);
  for (const [a, b] of links) {
    deg[a]++;
    deg[b]++;
  }
  nodes.forEach((nd, i) => {
    if (nd.kind !== "tech") return;
    const parents = links.filter(([, b]) => b === i).map(([a]) => a);
    x[i] = parents.reduce((s, p) => s + x[p], 0) / parents.length + (rand() - 0.5) * 40;
    y[i] = parents.reduce((s, p) => s + y[p], 0) / parents.length + (rand() - 0.5) * 40;
  });

  const iters = 350;
  for (let it = 0; it < iters; it++) {
    const cool = 1 - (it / iters) * 0.9;
    const fx = new Float64Array(n);
    const fy = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = x[i] - x[j];
        const dy = y[i] - y[j];
        const d2 = Math.max(dx * dx + dy * dy, 25);
        const d = Math.sqrt(d2);
        const f = (900 * q[i] * q[j]) / d2;
        fx[i] += (dx / d) * f;
        fy[i] += (dy / d) * f;
        fx[j] -= (dx / d) * f;
        fy[j] -= (dy / d) * f;
      }
    }
    for (const [a, b] of links) {
      const dx = x[b] - x[a];
      const dy = y[b] - y[a];
      const d = Math.max(Math.hypot(dx, dy), 0.01);
      const L = nodes[b].shared ? 110 : 40;
      // Weaker springs on hubs (Python links most items) so they don't pull everything into one knot
      const f = ((d - L) * 0.07) / Math.min(deg[a], deg[b]);
      fx[a] += (dx / d) * f;
      fy[a] += (dy / d) * f;
      fx[b] -= (dx / d) * f;
      fy[b] -= (dy / d) * f;
    }
    for (let i = 0; i < n; i++) {
      fx[i] -= x[i] * 0.012;
      fy[i] -= y[i] * 0.012 * (w / h);
      x[i] += Math.max(-12, Math.min(12, fx[i])) * cool;
      y[i] += Math.max(-12, Math.min(12, fy[i])) * cool;
    }
  }

  // Fit the result into the box, leaving room for labels on the sides
  const padX = Math.min(90, w * 0.16);
  const padY = 28;
  const minX = Math.min(...x), maxX = Math.max(...x), minY = Math.min(...y), maxY = Math.max(...y);
  const sx = (w - padX * 2) / (maxX - minX || 1);
  const sy = (h - padY * 2) / (maxY - minY || 1);
  const out = nodes.map((_, i) => ({ x: padX + (x[i] - minX) * sx, y: padY + (y[i] - minY) * sy }));

  // Nudge always-visible labels apart vertically so they don't overprint each other
  const labeled = nodes.map((nd, i) => i).filter((i) => nodes[i].kind !== "tech" || (nodes[i].shared && !isCompact(w)));
  // A label that fits on neither side: slide its node inward until it fits on the left
  for (const i of labeled) {
    const lw = labelWidth(nodes[i]);
    if (!labelOnRight(out[i].x, nodes[i], w) && out[i].x - lw < 0) out[i].x = Math.min(lw, w - 12);
  }
  const box = (i: number) => {
    const wLabel = labelWidth(nodes[i]);
    return labelOnRight(out[i].x, nodes[i], w) ? [out[i].x - 8, out[i].x + wLabel] : [out[i].x - wLabel, out[i].x + 8];
  };
  for (let pass = 0; pass < 60; pass++) {
    let moved = false;
    for (const i of labeled) {
      for (const j of labeled) {
        if (j <= i) continue;
        const [a0, a1] = box(i);
        const [b0, b1] = box(j);
        const dy = out[j].y - out[i].y;
        if (a0 < b1 && b0 < a1 && Math.abs(dy) < 20) {
          const push = (20 - Math.abs(dy)) / 2 + 0.5;
          const s = dy >= 0 ? 1 : -1;
          out[i].y = Math.max(padY, Math.min(h - padY, out[i].y - s * push));
          out[j].y = Math.max(padY, Math.min(h - padY, out[j].y + s * push));
          moved = true;
        }
      }
    }
    if (!moved) break;
  }
  return out;
}

const copy = {
  fr: {
    legend: ["Expériences", "Projets", "Technologies"],
    hint: "Cliquez sur un point pour voir ce qu'il relie. Au clavier : Tab, puis les flèches.",
    exp: "Expérience",
    proj: "Projet",
    tech: "Technologie",
    usedIn: (n: number) => `Utilisée dans ${n} ${n > 1 ? "expériences et projets" : "élément"} :`,
    openExp: "Voir le parcours",
    openProj: "Voir le projet",
    aria: "Graphe du parcours : expériences, projets et technologies reliés",
  },
  en: {
    legend: ["Experience", "Projects", "Technologies"],
    hint: "Click a point to see what it connects to. With a keyboard: Tab, then the arrow keys.",
    exp: "Experience",
    proj: "Project",
    tech: "Technology",
    usedIn: (n: number) => `Used in ${n} ${n > 1 ? "roles and projects" : "item"}:`,
    openExp: "See background",
    openProj: "See project",
    aria: "Career graph: experience, projects and technologies, connected",
  },
};

export function KnowledgeGraph({ profile, language }: { profile: UserProfile; language: "fr" | "en" }) {
  const t = copy[language];
  const { nodes, edges, usage, items } = useMemo(() => buildGraph(profile), [profile]);
  const boxRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef(new Map<string, SVGGElement>());
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    // The layout is O(n²) per run: wait until a window resize settles instead of rerunning it per pixel
    let timer: ReturnType<typeof setTimeout> | undefined;
    let first = true;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      clearTimeout(timer);
      timer = setTimeout(() => setSize((s) => (s?.w === w ? s : { w, h: isCompact(w) ? 700 : 680 })), first ? 0 : 150);
      first = false;
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      clearTimeout(timer);
    };
  }, []);

  const pos = useMemo(() => (size ? layout(nodes, edges, size.w, size.h) : null), [nodes, edges, size]);
  const index = useMemo(() => new Map(nodes.map((n, i) => [n.id, i])), [nodes]);

  const focus = hovered ?? selected;
  const near = useMemo(() => {
    const s = new Set([focus]);
    for (const [a, b] of edges) {
      if (a === focus) s.add(b);
      if (b === focus) s.add(a);
    }
    return s;
  }, [focus, edges]);

  const sel = nodes[index.get(selected) ?? 0];
  const order = useMemo(() => nodes.filter((n) => n.kind !== "tech" || n.shared).map((n) => n.id), [nodes]);

  // On narrow screens the panel sits below a tall graph: bring it into view after a tap
  const revealPanel = () => {
    const el = panelRef.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight - 80) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
  };

  // One tab stop for the whole graph (the selected point); arrow keys move between points
  const moveBy = (id: string, key: string) => {
    const i = order.indexOf(id);
    const next =
      key === "Home" ? order[0]
      : key === "End" ? order[order.length - 1]
      : key === "ArrowRight" || key === "ArrowDown" ? order[(i + 1) % order.length]
      : order[(i - 1 + order.length) % order.length];
    setSelected(next);
    nodeRefs.current.get(next)?.focus();
  };

  const interact = (id: string) => ({
    ref: (el: SVGGElement | null) => {
      if (el) nodeRefs.current.set(id, el);
      else nodeRefs.current.delete(id);
    },
    tabIndex: id === selected ? 0 : -1,
    role: "button",
    "aria-pressed": selected === id,
    onClick: () => {
      setSelected(id);
      revealPanel();
    },
    onMouseEnter: () => setHovered(id),
    onMouseLeave: () => setHovered(null),
    onFocus: () => setHovered(id),
    onBlur: () => setHovered(null),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setSelected(id);
      } else if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        moveBy(id, e.key);
      }
    },
    className: "cursor-pointer outline-none",
  });

  return (
    <>
      <div style={{ gridArea: "graph" }} className="min-w-0">
        <div ref={boxRef} className="relative h-[700px] w-full min-[520px]:h-[680px]">
          {pos && size && (
            <svg width={size.w} height={size.h} role="group" aria-label={t.aria} className="absolute inset-0 overflow-visible">
              <g>
                {edges.map(([a, b], i) => {
                  const pa = pos[index.get(a)!];
                  const pb = pos[index.get(b)!];
                  const on = a === focus || b === focus;
                  return (
                    <line
                      key={`${a}|${b}`}
                      x1={pa.x}
                      y1={pa.y}
                      x2={pb.x}
                      y2={pb.y}
                      pathLength={1}
                      className="kg-edge"
                      style={{ ["--i" as string]: i, transition: "stroke 150ms, opacity 150ms" }}
                      stroke={on ? "#1C1F24" : "#B4BAB1"}
                      strokeWidth={on ? 1.4 : 1}
                      opacity={on || !focus ? 1 : 0.45}
                    />
                  );
                })}
              </g>
              <g>
                {nodes.map((nd, i) => {
                  const p = pos[i];
                  const dim = !near.has(nd.id);
                  const isItem = nd.kind !== "tech";
                  const showLabel = isItem || (nd.shared && (!isCompact(size.w) || near.has(nd.id)));
                  const r = nd.kind === "exp" ? 9 : nd.kind === "proj" ? 7.5 : nd.shared ? 4.5 : 2.5;
                  const right = labelOnRight(p.x, nd, size.w);
                  const fill = nd.kind === "exp" ? "#1F4FD8" : nd.kind === "proj" ? "#F2600C" : nd.shared ? "#EEF0EC" : "#8A9089";
                  const clickable = isItem || nd.shared;
                  return (
                    <g key={nd.id} transform={`translate(${p.x} ${p.y})`} {...(clickable ? interact(nd.id) : { "aria-hidden": true })} aria-label={clickable ? nd.label : undefined}>
                      <g className="kg-node" style={{ ["--i" as string]: i, opacity: dim ? 0.28 : 1, transition: "opacity 150ms" }}>
                        {clickable && <circle r={16} fill="transparent" />}
                        {(selected === nd.id || hovered === nd.id) && clickable && (
                          <circle r={r + 5} fill="none" stroke="#1C1F24" strokeWidth={1.5} />
                        )}
                        <circle r={r} fill={fill} stroke={nd.kind === "tech" && nd.shared ? "#1C1F24" : "none"} strokeWidth={1.4} />
                        {showLabel && (
                          <text
                            x={right ? r + 7 : -(r + 7)}
                            y={4}
                            textAnchor={right ? "start" : "end"}
                            fontSize={isItem ? 14 : 12}
                            fontWeight={isItem ? 600 : 400}
                            fill={isItem ? "#1C1F24" : "#5B6169"}
                            paintOrder="stroke"
                            stroke="#EEF0EC"
                            strokeWidth={4}
                            strokeLinejoin="round"
                          >
                            {nd.label}
                          </text>
                        )}
                      </g>
                    </g>
                  );
                })}
              </g>
            </svg>
          )}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[14px] text-graphite">
          <span className="flex items-center gap-2"><span className="dot bg-exp" />{t.legend[0]}</span>
          <span className="flex items-center gap-2"><span className="dot bg-proj" />{t.legend[1]}</span>
          <span className="flex items-center gap-2"><span className="dot border-[1.5px] border-ink" />{t.legend[2]}</span>
          <span className="basis-full sm:basis-auto">{t.hint}</span>
        </div>
      </div>

      <div ref={panelRef} style={{ gridArea: "panel" }} aria-live="polite" className="scroll-mt-20 self-end border-t border-rule pt-6">
        {sel?.item ? (
          <div>
            <p className="flex items-center gap-2 text-[14px] text-graphite">
              <span className={`dot ${sel.kind === "exp" ? "bg-exp" : "bg-proj"}`} />
              {sel.kind === "exp" ? t.exp : t.proj}
              {sel.item.period && <span className="ml-2">{sel.item.period}</span>}
            </p>
            <p className="mt-2 text-[1.5rem] font-bold leading-tight tracking-[-0.02em]">{sel.item.place ?? sel.item.title}</p>
            {sel.item.place && <p className="mt-1 text-graphite">{sel.item.title}</p>}
            <p className="mt-3 line-clamp-4 max-w-[60ch] text-[15px]">{sel.item.text}</p>
            {sel.item.techs.length > 0 && <p className="mt-3 text-[15px] text-graphite">{sel.item.techs.join(", ")}</p>}
            <Link href={sel.item.href as any} className="link mt-4 inline-block text-[15px] font-medium">
              {sel.kind === "exp" ? t.openExp : t.openProj}
            </Link>
          </div>
        ) : sel ? (
          <div>
            <p className="flex items-center gap-2 text-[14px] text-graphite">
              <span className="dot border-[1.5px] border-ink" />
              {t.tech}
            </p>
            <p className="mt-2 text-[1.5rem] font-bold leading-tight tracking-[-0.02em]">{sel.label}</p>
            <p className="mt-3 text-[15px] text-graphite">{t.usedIn(usage.get(sel.label)?.length ?? 0)}</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {(usage.get(sel.label) ?? []).map((id) => {
                const it = items.find((x) => x.id === id)!;
                return (
                  <li key={id}>
                    <button onClick={() => setSelected(id)} className="flex items-center gap-2 rounded-md border border-rule px-3 py-1.5 text-[14px] hover:border-ink">
                      <span className={`dot ${it.kind === "exp" ? "bg-exp" : "bg-proj"}`} />
                      {it.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>
    </>
  );
}
