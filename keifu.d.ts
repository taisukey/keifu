/* keifu （系譜） — type definitions for keifu.js / keifu.mjs (v0.5) */

export interface KeifuNode {
  id: string;
  label: string;
  kind?: string;
  group?: string;
  /** Day index for the lineage timeline (0-based). */
  day?: number;
  meta?: { role?: string; note?: string; [key: string]: unknown };
  /** Rendered as a ghost (kept in the lineage, not deleted). */
  superseded?: boolean;
}

export interface KeifuEdge {
  from: string;
  to: string;
  qty?: number;
  label?: string;
  /** "derive" renders dashed (lineage derivation). */
  type?: string;
  day?: number;
}

export interface KeifuEvent {
  day: number;
  text: string;
  node?: string;
}

export interface KeifuData {
  nodes: KeifuNode[];
  edges: KeifuEdge[];
  events?: KeifuEvent[];
  /** Labels for day indices, used by the timeline. */
  dates?: string[];
}

export interface KeifuNodeStyle {
  color?: string;
  radius?: number;
  shape?: "circle" | "rect" | "diamond";
}

export interface KeifuDerivedItem {
  node: KeifuNode;
  qty?: number;
  edge: KeifuEdge;
}

export interface KeifuDerived {
  children: KeifuDerivedItem[];
  parents: KeifuDerivedItem[];
}

export interface KeifuRenderHelpers {
  color: string;
  radius: number;
  svgNS: string;
}

export type KeifuView = "graph" | "cards" | "tree";
export type KeifuLayout = "force" | "hierarchy" | "timeline" | "layered" | "placed";
export type KeifuTone = "std" | "dark" | "mono";

/** A theme: CSS custom properties (--kf-*) plus node colours by group/kind key. */
export interface KeifuTheme {
  vars?: Record<string, string>;
  colors?: Record<string, string>;
}

export interface KeifuOptions {
  view?: KeifuView;
  layout?: KeifuLayout;
  tone?: KeifuTone;
  theme?: KeifuTheme;
  strings?: Partial<{
    graph: string; cards: string; tree: string; fit: string;
    zoomIn: string; zoomOut: string;
    composition: string; whereUsed: string;
    shared: string; superseded: string; play: string; pause: string;
    search: string; counts: string;
    layoutForce: string; layoutHierarchy: string; layoutTimeline: string; layoutLayered: string; layoutPlaced: string;
    depth: string; depthAll: string;
  }>;
  colors?: Record<string, string>;
  nodeStyle?: Record<string, KeifuNodeStyle>;
  renderNode?: (node: KeifuNode, helpers: KeifuRenderHelpers) => SVGElement | null;
  renderDetail?: (node: KeifuNode, derived: KeifuDerived) => string | Element | null;
  onSelect?: (id: string) => void;
  onHover?: (id: string | null) => void;
  onDragEnd?: (id: string) => void;
  onViewChange?: (view: KeifuView) => void;
  onDayChange?: (day: number) => void;
}

export interface KeifuHandle {
  /** Replace the data; positions of surviving nodes are kept. */
  setData(data: KeifuData): void;
  /** Set the current day (a day value from the data model). Snaps to the
   *  latest day not after the value; null means the latest day. */
  setDay(day: number | null): void;
  /** Start timeline playback (the same motion as the play button;
   *  under prefers-reduced-motion it jumps to the last day instead). */
  play(): void;
  /** Stop timeline playback. */
  pause(): void;
  select(id: string): void;
  /** Select and centre the view on the node, expanding collapsed ancestors. */
  focus(id: string): void;
  /** Neighbour emphasis for a node (null clears). */
  highlight(id: string | null): void;
  /** Show only nodes passing the predicate (null clears). */
  filter(fn: ((node: KeifuNode) => boolean) | null): void;
  expand(id: string): void;
  collapse(id: string): void;
  /** Reset the viewport to show the whole graph. */
  fit(): void;
  setLayout(name: KeifuLayout): void;
  setTone(name: KeifuTone): void;
  /** Apply a theme ({vars, colors}); null clears it. Theme vars outrank tone presets. */
  setTheme(theme: KeifuTheme | null): void;
  /** Serialized SVG of the current graph view, or null outside the graph view. */
  exportSVG(): string | null;
  /** Data-level export of the full current dataset as a Graphviz DOT digraph. */
  exportDOT(): string;
  /** Data-level export of the full current dataset as Mermaid flowchart text. */
  exportMermaid(): string;
  /** Data-level export of the full current dataset as timeline notation,
   *  or null when the dataset cannot be expressed in it (no ISO date
   *  labels, a node without a day, or an inexpressible id). */
  exportTimeline(): string | null;
  destroy(): void;
}

export declare function mount(el: HTMLElement, data: KeifuData, opts?: KeifuOptions): KeifuHandle;
/** Import the common subset of Mermaid flowchart syntax as keifu data (null when no flowchart header is found). */
export declare function fromMermaid(text: string): KeifuData | null;
export declare function fromDOT(text: string): KeifuData | null;
/** Import a plain-text timeline notation (one "YYYY-MM-DD label" entry per line, "#" sections as groups) as keifu data (null when the text is outside the supported subset). */
export declare function fromTimeline(text: string): KeifuData | null;
/** The dataset as Mermaid flowchart text (the pure twin of the handle's exportMermaid). */
export declare function toMermaid(nodes: KeifuNode[], edges: KeifuEdge[]): string;
/** The dataset as timeline notation (the pure twin of the handle's exportTimeline). */
export declare function toTimeline(nodes: KeifuNode[], dates: string[] | null): string | null;
export declare const version: string;
