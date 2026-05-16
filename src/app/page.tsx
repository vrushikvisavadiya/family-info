"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Person } from "@/data/familyData";
import FamilyTree from "@/components/FamilyTree";
import PersonForm from "@/components/PersonForm";
import { useAuth } from "@/components/AuthProvider";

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
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [people, setPeople] = useState<Person[]>([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Person | null>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  // Load family data from API on mount
  useEffect(() => {
    if (!user) return;
    fetch("/api/family")
      .then((res) => res.json())
      .then((data) => {
        setPeople(data.familyData ?? []);
        setDataLoaded(true);
      })
      .catch(() => setDataLoaded(true));
  }, [user]);

  // Auto-save family data to API whenever people changes (admin only, debounced)
  useEffect(() => {
    if (!dataLoaded || !user || user.role !== "admin") return;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      fetch("/api/family", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ familyData: people }),
      }).catch(console.error);
    }, 800);
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [people, dataLoaded, user]);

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
        return syncSpouses(prev, saved, oldSpouseIds);
      }
      const withNew = [...prev, saved];
      return syncSpouses(withNew, saved, []);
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

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-gray-400 text-lg">Loading…</div>
      </div>
    );
  }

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

          <div className="flex items-center gap-3">
            {user.role === "admin" && (
              <button
                onClick={() => router.push("/admin")}
                className="px-3 py-1.5 rounded-lg bg-purple-100 text-purple-700 text-xs font-medium hover:bg-purple-200 transition-colors"
              >
                Admin
              </button>
            )}
            <span className="text-sm text-gray-500">{user.username}</span>
            <button
              onClick={logout}
              className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 text-xs font-medium hover:bg-gray-200 transition-colors"
            >
              Sign Out
            </button>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-blue-500 text-white text-sm font-semibold hover:from-violet-600 hover:to-blue-600 transition-colors shadow-sm"
            >
              <span className="text-base leading-none">+</span>
              Add Person
            </button>
          </div>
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
