"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { UserProfile } from "@/lib/readProfile";

type Kind = "me" | "exp" | "proj" | "tech";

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

  // Only technologies shared by two or more items become nodes; one-off ones are listed in the panel
  const shared = [...usage.entries()].filter(([, ids]) => ids.length > 1);
  // "me" (the photo) is last so it is drawn on top; it links to each experience
  const nodes: GNode[] = [
    ...items.map((it) => ({ id: it.id, kind: it.kind, label: it.label, shared: true, item: it })),
    ...shared.map(([t]) => ({ id: `tech-${t}`, kind: "tech" as const, label: t, shared: true })),
    { id: "me", kind: "me", label: profile.name, shared: true },
  ];
  const edges: [string, string][] = [
    ...items.filter((it) => it.kind === "exp").map((it) => ["me", it.id] as [string, string]),
    ...shared.flatMap(([t, ids]) => ids.map((id) => [id, `tech-${t}`] as [string, string])),
  ];
  return { nodes, edges, usage, items };
}

// Narrow screens: everything on one side of the photo, technology labels only around the selection
const isCompact = (w: number) => w < 520;
const isItem = (nd: GNode) => nd.kind === "exp" || nd.kind === "proj";
const meRadius = (w: number) => (isCompact(w) ? 28 : 40);
// x of the middle column (photo, experiences): page centre, or the left edge on narrow screens
const centreX = (w: number) => (isCompact(w) ? meRadius(w) + 24 : w / 2);
const LABEL_GAP = 7;

let measureCtx: CanvasRenderingContext2D | null | undefined;
// Real text width in the page font (canvas), with a rough fallback
function textWidth(text: string, px: number, weight: number) {
  if (measureCtx === undefined) measureCtx = document.createElement("canvas").getContext("2d");
  if (!measureCtx) return text.length * px * 0.56;
  measureCtx.font = `${weight} ${px}px ${getComputedStyle(document.body).fontFamily}`;
  return measureCtx.measureText(text).width;
}
const labelWidth = (nd: GNode) => (isItem(nd) ? textWidth(nd.label, 14, 600) : textWidth(nd.label, 12, 400));

type Pt = { x: number; y: number };

/**
 * Structured layout: the photo in the middle with the experiences around it, then on each side a
 * column of shared technologies and an outer column of projects whose labels point outwards.
 * Sides and vertical order come from barycentric sweeps (each node aims for the average position
 * of its neighbours, then every column is re-spaced evenly), which keeps edge crossings low.
 */
function layout(nodes: GNode[], edges: [string, string][], w: number, h: number): Pt[] {
  const compact = isCompact(w);
  const cx = centreX(w);
  const cy = h / 2;
  const half = compact ? w - cx : w / 2; // room available on a side
  const R = meRadius(w);
  const out: Pt[] = nodes.map(() => ({ x: cx, y: cy }));
  const idx = new Map(nodes.map((n, i) => [n.id, i]));
  const nbrs: number[][] = nodes.map(() => []);
  for (const [a, b] of edges) {
    const i = idx.get(a)!;
    const j = idx.get(b)!;
    nbrs[i].push(j);
    nbrs[j].push(i);
  }
  const ofKind = (k: Kind) => nodes.map((n, i) => (n.kind === k ? i : -1)).filter((i) => i >= 0);
  const exps = ofKind("exp");
  const projs = ofKind("proj");
  // A technology used by a large share of items (Python) sits in the middle column, so its links fan out to both sides
  const itemCount = exps.length + projs.length;
  const isHub = (i: number) => nbrs[i].length > itemCount * 0.4;
  const hubs = ofKind("tech").filter(isHub);
  const techs = ofKind("tech").filter((i) => !isHub(i));

  // Column offsets from the centre. On desktop the project labels must fit between node and edge.
  const longest = Math.max(0, ...projs.map((i) => labelWidth(nodes[i])));
  const fit = Math.min(half * 0.72, half - longest - LABEL_GAP - 18);
  const projX = compact ? fit : Math.max(half * 0.42, fit);
  const techX = (projX + R + 22) / 2;
  const spreadP = h / 2 - 26;
  const spreadT = spreadP * 0.84;

  // Experiences (then hubs) around the photo, alternately above and below, nudged sideways so no edge crosses a node
  [...exps, ...hubs].forEach((i, k) => {
    const level = Math.floor(k / 2);
    const dir = k % 2 === 0 ? -1 : 1;
    const dx = exps.length + hubs.length > 2 ? (level % 2 === 0 ? -24 : 24) : 0;
    out[i] = { x: cx + dx, y: cy + dir * (R + 52 + level * 64) };
  });

  // One column: nodes keep their order, spread evenly in height and bent slightly like a bracket
  const column = (list: number[], side: -1 | 1, x0: number, spread: number) =>
    list.forEach((i, k) => {
      const t = list.length === 1 ? 0 : -1 + (2 * k + 1) / list.length;
      out[i] = { x: cx + side * x0 * (1 - 0.22 * (1 - Math.sqrt(1 - t * t))), y: cy + t * spread };
    });
  // Split into left/right halves by wanted x, then order each half by wanted y
  const assign = (list: number[], want: Pt[], x0: number, spread: number) => {
    if (compact) return column([...list].sort((a, b) => want[a].y - want[b].y), 1, x0, spread);
    const byX = [...list].sort((a, b) => want[a].x - want[b].x);
    const left = byX.slice(0, Math.floor(list.length / 2));
    const right = byX.slice(left.length);
    const byY = (a: number, b: number) => want[a].y - want[b].y;
    column(left.sort(byY), -1, x0, spread);
    column(right.sort(byY), 1, x0, spread);
  };
  const barycentre = (i: number): Pt => {
    const ps = nbrs[i].filter((j) => nodes[j].kind !== "me").map((j) => out[j]);
    if (!ps.length) return out[i];
    return { x: ps.reduce((s, p) => s + p.x, 0) / ps.length, y: ps.reduce((s, p) => s + p.y, 0) / ps.length };
  };

  // Start with projects alternating sides in data order, then sweep
  projs.forEach((i, k) => (out[i] = { x: cx + (k % 2 ? 1 : -1), y: k }));
  assign(projs, out, projX, spreadP);
  for (let sweep = 0; sweep < 30; sweep++) {
    const wantT = out.map((p, i) => (nodes[i].kind === "tech" ? barycentre(i) : p));
    assign(techs, wantT, techX, spreadT);
    const wantP = out.map((p, i) => (nodes[i].kind === "proj" ? barycentre(i) : p));
    assign(projs, wantP, projX, spreadP);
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
    me: "Profil",
    openMe: "Voir le parcours complet",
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
    me: "Profile",
    openMe: "See full background",
    usedIn: (n: number) => `Used in ${n} ${n > 1 ? "roles and projects" : "item"}:`,
    openExp: "See background",
    openProj: "See project",
    aria: "Career graph: experience, projects and technologies, connected",
  },
};

export function KnowledgeGraph({ profile, language }: { profile: UserProfile; language: "fr" | "en" }) {
  const t = copy[language];
  const photo = "/images/avatar.jpg";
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
      timer = setTimeout(() => setSize((s) => (s?.w === w ? s : { w, h: isCompact(w) ? 680 : 640 })), first ? 0 : 150);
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
  // Keyboard order: the photo first, then experiences, projects and shared technologies
  const order = useMemo(() => ["me", ...nodes.filter((n) => n.kind !== "me" && (n.kind !== "tech" || n.shared)).map((n) => n.id)], [nodes]);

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
        <div ref={boxRef} className="relative h-[680px] w-full min-[520px]:h-[640px]">
          {pos && size && (
            <svg width={size.w} height={size.h} role="group" aria-label={t.aria} className="absolute inset-0 overflow-visible">
              <defs>
                <clipPath id="kg-photo">
                  <circle r={meRadius(size.w)} />
                </clipPath>
              </defs>
              <g>
                {edges.map(([a, b], i) => {
                  const pa = pos[index.get(a)!];
                  const pb = pos[index.get(b)!];
                  const on = a === focus || b === focus;
                  // Horizontal S-curves between columns; the short photo-to-experience links stay straight
                  const mx = (pa.x + pb.x) / 2;
                  const d = Math.abs(pa.x - pb.x) < 40
                    ? `M${pa.x},${pa.y}L${pb.x},${pb.y}`
                    : `M${pa.x},${pa.y}C${mx},${pa.y} ${mx},${pb.y} ${pb.x},${pb.y}`;
                  return (
                    <path
                      key={`${a}|${b}`}
                      d={d}
                      fill="none"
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
                  if (nd.kind === "me") {
                    const R = meRadius(size.w);
                    const on = selected === nd.id || hovered === nd.id;
                    return (
                      <g key={nd.id} transform={`translate(${p.x} ${p.y})`} {...interact(nd.id)} aria-label={nd.label}>
                        <g className="kg-node" style={{ ["--i" as string]: 0, opacity: dim ? 0.55 : 1, transition: "opacity 150ms" }}>
                          <circle r={R + 3} fill="#EEF0EC" />
                          {/* White studio background multiplied into the page colour */}
                          <image
                            href={photo}
                            x={-R}
                            y={-R}
                            width={2 * R}
                            height={2 * R}
                            preserveAspectRatio="xMidYMid slice"
                            clipPath="url(#kg-photo)"
                            style={{ mixBlendMode: "multiply" }}
                          />
                          <circle r={R} fill="none" stroke="#1C1F24" strokeWidth={on ? 2 : 1.25} />
                          {on && <circle r={R + 6} fill="none" stroke="#1C1F24" strokeWidth={1.5} />}
                        </g>
                      </g>
                    );
                  }
                  const item = isItem(nd);
                  const compact = isCompact(size.w);
                  const r = nd.kind === "exp" ? 9 : nd.kind === "proj" ? 7.5 : 4.5;
                  const fill = nd.kind === "exp" ? "#1F4FD8" : nd.kind === "proj" ? "#F2600C" : "#EEF0EC";
                  // Experiences: label above/below. Technologies: above. Projects: outwards, or inwards if it can't fit.
                  let label: { x: number; y: number; anchor: "start" | "middle" | "end" } | null = null;
                  // Centred labels slide sideways just enough to stay inside the frame
                  const centred = (y: number) => {
                    const halfW = labelWidth(nd) / 2 + 2;
                    const x = Math.min(Math.max(0, halfW - p.x), size.w - halfW - p.x);
                    return { x, y, anchor: "middle" as const };
                  };
                  if (nd.kind === "exp") {
                    label = centred(p.y < size.h / 2 ? -(r + 8) : r + 17);
                  } else if (nd.kind === "tech") {
                    if (!compact || near.has(nd.id)) label = centred(-(r + 6));
                  } else {
                    const outward = p.x >= centreX(size.w) ? 1 : -1;
                    const room = outward === 1 ? size.w - p.x : p.x;
                    const dir = room >= r + LABEL_GAP + labelWidth(nd) + 2 ? outward : -outward;
                    label = { x: dir * (r + LABEL_GAP), y: 4.5, anchor: dir === 1 ? "start" : "end" };
                  }
                  return (
                    <g key={nd.id} transform={`translate(${p.x} ${p.y})`} {...interact(nd.id)} aria-label={nd.label}>
                      <g className="kg-node" style={{ ["--i" as string]: i, opacity: dim ? 0.28 : 1, transition: "opacity 150ms" }}>
                        <circle r={16} fill="transparent" />
                        {(selected === nd.id || hovered === nd.id) && (
                          <circle r={r + 5} fill="none" stroke="#1C1F24" strokeWidth={1.5} />
                        )}
                        <circle r={r} fill={fill} stroke={nd.kind === "tech" ? "#1C1F24" : "none"} strokeWidth={1.4} />
                        {label && (
                          <text
                            x={label.x}
                            y={label.y}
                            textAnchor={label.anchor}
                            fontSize={item ? 14 : 12}
                            fontWeight={item ? 600 : 400}
                            fill={item ? "#1C1F24" : "#5B6169"}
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
        ) : sel?.kind === "me" ? (
          <div>
            <p className="text-[14px] text-graphite">{t.me}</p>
            <p className="mt-2 text-[1.5rem] font-bold leading-tight tracking-[-0.02em]">{profile.name}</p>
            {profile.hero?.subtitle && <p className="mt-1 text-graphite">{profile.hero.subtitle.split("·")[0].trim()}</p>}
            <p className="mt-3 max-w-[60ch] text-[15px]">{profile.bio}</p>
            <Link href="/about" className="link mt-4 inline-block text-[15px] font-medium">
              {t.openMe}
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
