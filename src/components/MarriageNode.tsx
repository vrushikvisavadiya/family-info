"use client";

import { Handle, Position } from "@xyflow/react";

export default function MarriageNode() {
  return (
    <div
      style={{ width: 14, height: 14 }}
      className="rounded-full bg-gray-400 border-2 border-white shadow-sm"
    >
      {/* Receives edges from both parents */}
      <Handle
        id="left"
        type="target"
        position={Position.Left}
        style={{
          background: "transparent",
          border: "none",
          width: 1,
          height: 1,
        }}
      />
      <Handle
        id="right"
        type="target"
        position={Position.Right}
        style={{
          background: "transparent",
          border: "none",
          width: 1,
          height: 1,
        }}
      />
      {/* Sends edges to children */}
      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        style={{
          background: "transparent",
          border: "none",
          width: 1,
          height: 1,
        }}
      />
    </div>
  );
}
