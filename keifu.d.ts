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

export type KeifuView = "graph" | "cards" | "tree" | "matrix" | (string & {});
/** A view registered from outside the core with keifu.registerView.
 *  `when` returns true when the view can draw this data, or a string
 *  saying why not — the view's button then stays visible but disabled,
 *  with the string as its title; if the view is on stage when its data
 *  stops qualifying, the viewer falls back to the graph view. The id
 *  must not reuse a built-in view's ("graph" / "cards" / "tree" /
 *  "matrix"); such a registration is refused. */
export interface KeifuViewDef {
  id: string;
  label: string;
  when?: (data: KeifuData) => boolean | string;
  render: (el: HTMLElement, data: KeifuData) => string | void;
}
/** Diff classification of a node for the window passed to setDiff. */
export type KeifuDiffClass = "new" | "rep" | "gone" | "same" | "unknown" | "future";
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
  /** Initial diff window [from, to], applied from the first paint
   *  (for hosts that render statically and never call setDiff). */
  diff?: [number, number];
  /** Where the transport controls (fit / play / slider / date) live.
   *  "bar" (default): inside the top bar, as always.
   *  "below": in their own strip under the stage, above the detail
   *  panel; the top bar then groups into fixed one-line strips
   *  (views / layouts / search / counts+depth) whose heights never
   *  change, so nothing under them ever moves. */
  transport?: "bar" | "below";
  /** Show the bar's tools — search box, hit count, node counts and
   *  the depth selector (default true). Set false when the host page
   *  already provides search, or the bar must stay minimal; the
   *  viewer itself keeps working, including handle.filter(). */
  tools?: boolean;
  tone?: KeifuTone;
  theme?: KeifuTheme;
  strings?: Partial<{
    graph: string; cards: string; tree: string; fit: string;
    zoomIn: string; zoomOut: string;
    composition: string; whereUsed: string;
    shared: string; superseded: string; play: string; pause: string;
    search: string;
    /** A "{n} nodes · {e} edges · {d} days" template, or a function
        (n, e, d) returning the line (the built-in default is a
        function so the English plurals come out right). */
    counts: string | ((n: number, e: number, d: number) => string);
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

/** One input problem reported by handle.issues(): input the library
 *  could not use, named instead of silently dropped — a qty or day
 *  that does not read as a number, an edge naming a missing node, a
 *  node with no usable or a repeated id, an event with no text, or a
 *  non-object entry (or a nodes/edges/events field that is not an
 *  array). */
export interface KeifuIssue {
  kind: string;
  id?: string;
  from?: string;
  to?: string;
  value?: unknown;
}

export interface KeifuHandle {
  /** Replace the data; positions of surviving nodes are kept. */
  setData(data: KeifuData): void;
  /** Set the current day (a day value from the data model). Snaps to the
   *  latest day not after the value; null means the latest day. */
  setDay(day: number | null): void;
  /** Compare two days and highlight what changed in the window
   *  (from, to]: new nodes, replaced nodes (a successor arriving via a
   *  derive edge — the edge's day is the day the successor took over)
   *  and gone nodes light up; the rest sink. When a node is both born
   *  and replaced inside the window, "new" wins. A node that left
   *  without a successor is dated by meta.out (when a successor
   *  exists, the derive edge's day governs and meta.out is not
   *  consulted). A superseded node with neither a successor nor
   *  meta.out left on an unknown day: it is "gone" only when the
   *  window covers every day it could have left on, and "unknown"
   *  otherwise. Pass null (or non-finite numbers) to clear.
   *  Graph view only. */
  setDiff(from: number | null, to?: number | null): void;
  /** Counts of the current diff classification (all zero when no
   *  diff is active). "future" nodes are not counted. */
  diffSummary(): { new: number; rep: number; gone: number; same: number; unknown: number };
  /** The current diff classification by node id (empty when no diff
   *  is active). */
  diffDetail(): Record<string, KeifuDiffClass>;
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
  /** Data-level export of the full current dataset as Mermaid flowchart
   *  text, or null when an edge label cannot be expressed in it
   *  (a label holding both "|" and a newline). */
  exportMermaid(): string | null;
  /** Data-level export of the full current dataset as timeline notation,
   *  or null when the dataset cannot be expressed in it (no ISO date
   *  labels, a node without a day, or an inexpressible id). */
  exportTimeline(): string | null;
  /** Input dropped at ingest, reported instead of silently lost:
   *  qty and day values that do not read as numbers, edges naming
   *  missing nodes, nodes with no usable or a repeated id, events
   *  with no text, and non-object entries. Ids are read as strings,
   *  so a numeric id names the same node as its string form.
   *  Empty when the data was clean. */
  issues(): KeifuIssue[];
  destroy(): void;
}

export declare function mount(el: HTMLElement, data: KeifuData, opts?: KeifuOptions): KeifuHandle;
/** Register an extra view (see KeifuViewDef). Registered views appear
 *  as additional buttons in the bar of every mount. */
export declare function registerView(def: KeifuViewDef): void;
/** Import the common subset of Mermaid flowchart syntax as keifu data (null when no flowchart header is found, a statement is outside the subset, or one id carries two different labels; presentation statements such as classDef and style are skipped). */
export declare function fromMermaid(text: string): KeifuData | null;
export declare function fromDOT(text: string): KeifuData | null;
/** Import a plain-text timeline notation (one "YYYY-MM-DD label" entry per line, "#" sections as groups) as keifu data (null when the text is outside the supported subset). */
export declare function fromTimeline(text: string): KeifuData | null;
/** The dataset as Mermaid flowchart text (the pure twin of the handle's exportMermaid), or null when the dataset cannot be expressed whole (a node with no usable or a repeated id, an edge naming a missing node, or an inexpressible edge label). */
export declare function toMermaid(nodes: KeifuNode[], edges: KeifuEdge[]): string | null;
/** The dataset as timeline notation (the pure twin of the handle's exportTimeline). */
export declare function toTimeline(nodes: KeifuNode[], dates: string[] | null): string | null;
export declare const version: string;
