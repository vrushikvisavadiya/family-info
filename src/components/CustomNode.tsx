"use client";

import { Handle, Position, NodeProps, Node } from "@xyflow/react";
import { Person } from "@/data/familyData";

export type PersonNode = Node<
  Person & { onEdit?: (id: string) => void },
  "person"
>;

export default function CustomNode({ data }: NodeProps<PersonNode>) {
  const isMale = data.gender === "male";
  const initials = data.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={`group relative flex flex-col items-center gap-2 rounded-2xl border-2 px-4 py-3 shadow-lg w-44 bg-white transition-all hover:shadow-xl cursor-default select-none ${
        isMale ? "border-blue-300" : "border-pink-300"
      }`}
    >
      {/* Top handle — receives parent-child edges */}
      <Handle
        type="target"
        position={Position.Top}
        id="top"
        style={{ background: "#9ca3af", width: 8, height: 8 }}
      />
      {/* Left handle — sends parent-marriage edges (for mother on right side) */}
      <Handle
        type="source"
        position={Position.Left}
        id="left"
        style={{ background: "#a78bfa", width: 8, height: 8 }}
      />
      {/* Right handle — sends spouse edges */}
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        style={{ background: "#a78bfa", width: 8, height: 8 }}
      />

      {data.onEdit && (
        <button
          onClick={() => data.onEdit!(data.id)}
          className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity w-5 h-5 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 text-xs"
          title="Edit person"
        >
          ✎
        </button>
      )}

      <div
        className={`relative w-14 h-14 rounded-full overflow-hidden border-2 flex-shrink-0 ${
          isMale ? "border-blue-400" : "border-pink-400"
        }`}
      >
        <img
          src={data.image}
          alt={data.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            const target = e.currentTarget;
            target.style.display = "none";
            const parent = target.parentElement;
            if (parent && !parent.querySelector(".fallback-initials")) {
              const fallback = document.createElement("div");
              fallback.className = `fallback-initials w-full h-full flex items-center justify-center font-bold text-lg ${
                isMale
                  ? "bg-blue-100 text-blue-600"
                  : "bg-pink-100 text-pink-600"
              }`;
              fallback.textContent = initials;
              parent.appendChild(fallback);
            }
          }}
        />
      </div>

      <div className="text-center w-full">
        <p className="font-semibold text-gray-800 text-sm leading-tight truncate">
          {data.name}
        </p>
        <span
          className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${
            isMale ? "bg-blue-50 text-blue-600" : "bg-pink-50 text-pink-600"
          }`}
        >
          {isMale ? "♂ Male" : "♀ Female"}
        </span>
      </div>

      {/* Bottom handle — sends parent-child edges */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        style={{ background: "#9ca3af", width: 8, height: 8 }}
      />
    </div>
  );
}
