import { mount, version, KeifuData, KeifuHandle } from "keifu";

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

// @ts-expect-error layout names are a closed union
handle.setLayout("spiral");
