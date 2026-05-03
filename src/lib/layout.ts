import dagre from "dagre";
import { Node, Edge } from "@xyflow/react";
import { Person } from "@/data/familyData";

const NODE_W = 176;
const NODE_H = 130;
const H_GAP = 60;
const MARRIAGE_W = 14;
const MARRIAGE_H = 14;

type EdgeData = { edgeType: "parent-marriage" | "marriage-child" | "spouse" };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyNode = Node<any>;

export function getLayoutedElements(
  nodes: AnyNode[],
  edges: Edge<EdgeData>[],
  people: Person[],
): { nodes: AnyNode[]; edges: Edge<EdgeData>[] } {
  const personMap = new Map(people.map((p) => [p.id, p]));

  // Separate person nodes from marriage nodes
  const personNodes = nodes.filter((n) => n.type === "person");
  const marriageNodes = nodes.filter((n) => n.type === "marriage");

  // Group children by (fatherId, motherId) → one virtual marriage node per couple
  const coupleMap = new Map<
    string,
    { fId: string; mId: string; children: string[] }
  >();
  people.forEach((person) => {
    const fId = person.fatherId ?? "";
    const mId = person.motherId ?? "";
    if (!fId && !mId) return;
    const key = `${fId}|${mId}`;
    if (!coupleMap.has(key)) coupleMap.set(key, { fId, mId, children: [] });
    coupleMap.get(key)!.children.push(person.id);
  });

  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: "TB",
    nodesep: H_GAP,
    ranksep: 130,
    marginx: 40,
    marginy: 40,
  });

  // Only add person nodes to dagre (marriage nodes are positioned manually)
  personNodes.forEach((node) => {
    g.setNode(node.id, { width: NODE_W, height: NODE_H });
  });

  // Add virtual marriage nodes to dagre for layout rank assignment only
  coupleMap.forEach(({ fId, mId, children }, key) => {
    const vId = `__m__${key}`;
    g.setNode(vId, { width: 1, height: 1 });
    if (fId) g.setEdge(fId, vId, { weight: 2 });
    if (mId) g.setEdge(mId, vId, { weight: 2 });
    children.forEach((cId) => g.setEdge(vId, cId, { weight: 2 }));
  });

  dagre.layout(g);

  // Extract positions for person nodes only
  const posMap = new Map<string, { x: number; y: number }>();
  personNodes.forEach((node) => {
    const n = g.node(node.id);
    posMap.set(node.id, { x: n.x - NODE_W / 2, y: n.y - NODE_H / 2 });
  });

  // ── Post-process 1: center multi-marriage persons between their spouses ──────
  people.forEach((person) => {
    const spouseIds = person.spouseIds ?? [];
    if (spouseIds.length < 2) return;

    const spousePositions = spouseIds
      .map((sid) => posMap.get(sid))
      .filter(Boolean) as { x: number; y: number }[];
    if (spousePositions.length < 2) return;

    const avgCenterX =
      spousePositions.reduce((s, p) => s + p.x + NODE_W / 2, 0) /
      spousePositions.length;

    const personPos = posMap.get(person.id);
    if (personPos) {
      posMap.set(person.id, { x: avgCenterX - NODE_W / 2, y: personPos.y });
    }

    const leftCount = Math.floor(spouseIds.length / 2);
    for (let i = 0; i < leftCount; i++) {
      const sid = spouseIds[leftCount - 1 - i];
      const sp = posMap.get(sid);
      if (sp) {
        const cx = avgCenterX - (i + 1) * (NODE_W + H_GAP);
        posMap.set(sid, { x: cx - NODE_W / 2, y: sp.y });
      }
    }
    for (let i = 0; i < spouseIds.length - leftCount; i++) {
      const sid = spouseIds[leftCount + i];
      const sp = posMap.get(sid);
      if (sp) {
        const cx = avgCenterX + (i + 1) * (NODE_W + H_GAP);
        posMap.set(sid, { x: cx - NODE_W / 2, y: sp.y });
      }
    }
  });

  // ── Post-process 2: "married-in" spouses (no parents) whose spouse HAS parents ─
  people.forEach((person) => {
    if (person.fatherId || person.motherId) return;

    const anchorId = (person.spouseIds ?? []).find((sid) => {
      const sp = personMap.get(sid);
      return sp && (sp.fatherId || sp.motherId);
    });
    if (!anchorId) return;

    const anchorPos = posMap.get(anchorId);
    if (!anchorPos) return;

    posMap.set(person.id, { x: anchorPos.x + NODE_W + H_GAP, y: anchorPos.y });
  });

  // ── Post-process 3: position marriage nodes at midpoint between parents ────
  // Marriage node id format: __m__fatherId|motherId
  const marriagePosMap = new Map<string, { x: number; y: number }>();
  marriageNodes.forEach((mNode) => {
    const key = mNode.id.replace("__m__", "");
    const [fId, mId] = key.split("|");

    const fPos = fId ? posMap.get(fId) : undefined;
    const mPos = mId ? posMap.get(mId) : undefined;

    if (fPos && mPos) {
      const fCenterX = fPos.x + NODE_W / 2;
      const mCenterX = mPos.x + NODE_W / 2;
      const midX = (fCenterX + mCenterX) / 2 - MARRIAGE_W / 2;
      // Use the y of whichever parent is available; both should be same rank
      const midY = fPos.y + NODE_H / 2 - MARRIAGE_H / 2;
      marriagePosMap.set(mNode.id, { x: midX, y: midY });
    } else if (fPos) {
      marriagePosMap.set(mNode.id, {
        x: fPos.x + NODE_W / 2 - MARRIAGE_W / 2,
        y: fPos.y + NODE_H / 2 - MARRIAGE_H / 2,
      });
    } else if (mPos) {
      marriagePosMap.set(mNode.id, {
        x: mPos.x + NODE_W / 2 - MARRIAGE_W / 2,
        y: mPos.y + NODE_H / 2 - MARRIAGE_H / 2,
      });
    }
  });

  // Build final node array
  const finalNodes = nodes.map((node) => {
    if (node.type === "marriage") {
      return {
        ...node,
        position: marriagePosMap.get(node.id) ?? { x: 0, y: 0 },
      };
    }
    return {
      ...node,
      position: posMap.get(node.id) ?? { x: 0, y: 0 },
    };
  });

  // Fix parent→marriage edge directions based on actual x positions
  // FamilyTree.tsx builds edges assuming father=left, mother=right.
  // After layout, the actual positions may differ — correct them here.
  const finalEdges = edges.map((edge) => {
    if (edge.data?.edgeType !== "parent-marriage") return edge;

    const sourcePos = posMap.get(edge.source);
    const targetPos = marriagePosMap.get(edge.target);
    if (!sourcePos || !targetPos) return edge;

    const sourceCenterX = sourcePos.x + NODE_W / 2;
    const targetCenterX = targetPos.x + MARRIAGE_W / 2;

    if (sourceCenterX <= targetCenterX) {
      // Parent is to the LEFT of marriage node → right handle → left handle
      return { ...edge, sourceHandle: "right", targetHandle: "left" };
    } else {
      // Parent is to the RIGHT of marriage node → left handle → right handle
      return { ...edge, sourceHandle: "left", targetHandle: "right" };
    }
  });

  return { nodes: finalNodes, edges: finalEdges };
}
