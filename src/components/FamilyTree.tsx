"use client";

import { useMemo, useEffect } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { Person } from "@/data/familyData";
import CustomNode, { PersonNode } from "./CustomNode";
import MarriageNode from "./MarriageNode";
import { getLayoutedElements } from "@/lib/layout";

type EdgeData = { edgeType: "parent-marriage" | "marriage-child" | "spouse" };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyNode = Node<any>;

const nodeTypes: NodeTypes = { person: CustomNode, marriage: MarriageNode };

function buildGraph(
  people: Person[],
  onEdit: (id: string) => void,
): { nodes: AnyNode[]; edges: Edge<EdgeData>[] } {
  const nodes: AnyNode[] = people.map((person) => ({
    id: person.id,
    type: "person",
    position: { x: 0, y: 0 },
    data: { ...person, onEdit },
  }));

  const edges: Edge<EdgeData>[] = [];

  // Group children by (fatherId, motherId) to create one marriage node per couple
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

  // Create marriage nodes + edges
  coupleMap.forEach(({ fId, mId, children }, key) => {
    const mNodeId = `__m__${key}`;

    // Marriage node (positioned by layout.ts)
    nodes.push({
      id: mNodeId,
      type: "marriage",
      position: { x: 0, y: 0 },
      data: {},
    });

    // Parent → marriage node edges (horizontal, straight)
    if (fId) {
      edges.push({
        id: `pm-f-${key}`,
        source: fId,
        target: mNodeId,
        sourceHandle: "right",
        targetHandle: "left",
        type: "straight",
        style: { stroke: "#9ca3af", strokeWidth: 1.5 },
        data: { edgeType: "parent-marriage" },
      });
    }
    if (mId) {
      edges.push({
        id: `pm-m-${key}`,
        source: mId,
        target: mNodeId,
        sourceHandle: "left",
        targetHandle: "right",
        type: "straight",
        style: { stroke: "#9ca3af", strokeWidth: 1.5 },
        data: { edgeType: "parent-marriage" },
      });
    }

    // Marriage node → children edges (vertical, smoothstep)
    children.forEach((childId) => {
      edges.push({
        id: `mc-${mNodeId}-${childId}`,
        source: mNodeId,
        target: childId,
        sourceHandle: "bottom",
        targetHandle: "top",
        type: "smoothstep",
        style: { stroke: "#9ca3af", strokeWidth: 1.5 },
        data: { edgeType: "marriage-child" },
      });
    });
  });

  return { nodes, edges };
}

type Props = {
  people: Person[];
  onEdit: (id: string) => void;
};

export default function FamilyTree({ people, onEdit }: Props) {
  const { nodes: layoutedNodes, edges: layoutedEdges } = useMemo(() => {
    const { nodes, edges } = buildGraph(people, onEdit);
    return getLayoutedElements(nodes as AnyNode[], edges, people);
  }, [people, onEdit]);

  const [nodes, setNodes, onNodesChange] = useNodesState(layoutedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layoutedEdges);

  useEffect(() => {
    setNodes(layoutedNodes);
    setEdges(layoutedEdges);
  }, [layoutedNodes, layoutedEdges, setNodes, setEdges]);

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.2}
        maxZoom={2}
        attributionPosition="bottom-right"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#e5e7eb"
        />
        <Controls
          showInteractive={false}
          style={{
            background: "white",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
          }}
        />
      </ReactFlow>
    </div>
  );
}
