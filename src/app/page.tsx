"use client";

import { useState, useCallback } from "react";
import { Person, initialFamilyData } from "@/data/familyData";
import FamilyTree from "@/components/FamilyTree";
import PersonForm from "@/components/PersonForm";

function syncSpouses(
  people: Person[],
  saved: Person,
  oldSpouseIds: string[],
): Person[] {
  const newSpouseIds = saved.spouseIds ?? [];
  const removed = oldSpouseIds.filter((id) => !newSpouseIds.includes(id));
  const added = newSpouseIds.filter((id) => !oldSpouseIds.includes(id));

  return people.map((p) => {
    if (p.id === saved.id) return saved;
    if (removed.includes(p.id)) {
      return {
        ...p,
        spouseIds: (p.spouseIds ?? []).filter((id) => id !== saved.id),
      };
    }
    if (added.includes(p.id) && !(p.spouseIds ?? []).includes(saved.id)) {
      return { ...p, spouseIds: [...(p.spouseIds ?? []), saved.id] };
    }
    return p;
  });
}

export default function Home() {
  const [people, setPeople] = useState<Person[]>(initialFamilyData);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Person | null>(null);

  const openAdd = () => {
    setEditTarget(null);
    setFormOpen(true);
  };

  const openEdit = useCallback(
    (id: string) => {
      const p = people.find((x) => x.id === id) ?? null;
      setEditTarget(p);
      setFormOpen(true);
    },
    [people],
  );

  const handleSave = (saved: Person) => {
    setPeople((prev) => {
      const existing = prev.find((p) => p.id === saved.id);
      if (existing) {
        const oldSpouseIds = existing.spouseIds ?? [];
        const updated = syncSpouses(prev, saved, oldSpouseIds);
        return updated;
      }
      const withNew = [...prev, saved];
      const oldSpouseIds: string[] = [];
      return syncSpouses(withNew, saved, oldSpouseIds);
    });
    setFormOpen(false);
    setEditTarget(null);
  };

  const handleDelete = (id: string) => {
    setPeople((prev) => {
      const filtered = prev.filter((p) => p.id !== id);
      return filtered.map((p) => ({
        ...p,
        fatherId: p.fatherId === id ? undefined : p.fatherId,
        motherId: p.motherId === id ? undefined : p.motherId,
        spouseIds: (p.spouseIds ?? []).filter((sid) => sid !== id),
      }));
    });
    setFormOpen(false);
    setEditTarget(null);
  };

  const handleClose = () => {
    setFormOpen(false);
    setEditTarget(null);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <header className="flex-shrink-0 px-6 py-3 bg-white border-b border-gray-200 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="white"
                className="w-5 h-5"
              >
                <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">
                Family Tree Builder
              </h1>
              <p className="text-xs text-gray-500">
                {people.length} people · interactive visualizer
              </p>
            </div>
          </div>

          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-blue-500 text-white text-sm font-semibold hover:from-violet-600 hover:to-blue-600 transition-colors shadow-sm"
          >
            <span className="text-base leading-none">+</span>
            Add Person
          </button>
        </div>

        <div className="flex items-center gap-5 mt-2 text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-5 h-0.5 bg-blue-300 rounded" />
            Father edge
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-5 h-0.5 bg-pink-300 rounded" />
            Mother edge
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="inline-block w-5 h-0.5 rounded"
              style={{
                background:
                  "repeating-linear-gradient(90deg,#a78bfa 0,#a78bfa 4px,transparent 4px,transparent 7px)",
              }}
            />
            Spouse edge
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-3 h-3 rounded-full border-2 border-blue-400 bg-blue-50" />
            Male
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-3 h-3 rounded-full border-2 border-pink-400 bg-pink-50" />
            Female
          </span>
          <span className="text-gray-400">· Hover a node to edit</span>
        </div>
      </header>

      <main className="flex-1 overflow-hidden">
        <FamilyTree people={people} onEdit={openEdit} />
      </main>

      {formOpen && (
        <PersonForm
          key={editTarget?.id ?? "new"}
          person={editTarget}
          people={people}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={handleClose}
        />
      )}
    </div>
  );
}
