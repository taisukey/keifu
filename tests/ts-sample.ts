import { mount, registerView, version, toMermaid, KeifuData, KeifuHandle, KeifuOptions } from "keifu";

const data: KeifuData = {
  nodes: [
    { id: "a", label: "Assembly", kind: "assembly", day: 0, meta: { role: "top" } },
    { id: "b", label: "Part", kind: "part", day: 1, superseded: false },
  ],
  edges: [{ from: "a", to: "b", qty: 2, day: 1 }],
  dates: ["2026-01-01", "2026-01-02"],
  events: [{ day: 1, text: "added" }],
};

const el = document.getElementById("app")!;
const handle: KeifuHandle = mount(el, data, {
  layout: "hierarchy",
  diff: [0, 1],
  tone: "mono",
  nodeStyle: { part: { shape: "rect", radius: 14 } },
  onSelect: (id: string) => console.log("selected", id),
  onHover: (id: string | null) => console.log("hover", id),
  renderDetail: (node, derived) => `${node.label}: ${derived.children.length} children`,
});

handle.focus("b");
handle.setDiff(0, 1);
const diffCounts = handle.diffSummary();
const diffById = handle.diffDetail();
console.log(diffCounts.gone, Object.keys(diffById).length);
handle.setDiff(null);
handle.setLayout("timeline");
handle.setLayout("placed");
handle.filter((n) => n.kind !== "part");
handle.filter(null);
const svg: string | null = handle.exportSVG();
console.log(version, svg === null ? "no svg" : svg.slice(0, 40));
const ingestIssues = handle.issues();
console.log(ingestIssues.length, ingestIssues[0]?.kind, ingestIssues[0]?.value);
const mermaidText: string | null = handle.exportMermaid();
const mermaidPure: string | null = toMermaid(data.nodes, data.edges);
console.log(mermaidText === null, mermaidPure === null);

// @ts-expect-error layout names are a closed union
handle.setLayout("spiral");

// 0.20.0 surface: the matrix view name and registerView.
const matrixOpts: KeifuOptions = { view: "matrix", transport: "below", tools: false };
console.log(matrixOpts.view);
registerView({
  id: "sankey",
  label: "Sankey",
  when: (d) => (d.edges.some((e) => e.qty != null) ? true : "needs quantities"),
  render: (el, d) => { el.textContent = String(d.nodes.length); },
});
