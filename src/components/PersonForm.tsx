"use client";

import { useState } from "react";
import { Person } from "@/data/familyData";

type Props = {
  person: Person | null;
  people: Person[];
  onSave: (person: Person) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
};

const EMPTY: Omit<Person, "id"> = {
  name: "",
  gender: "male",
  image: "",
  fatherId: undefined,
  motherId: undefined,
  spouseIds: [],
};

export default function PersonForm({
  person,
  people,
  onSave,
  onDelete,
  onClose,
}: Props) {
  const isEdit = person !== null;

  const [form, setForm] = useState<Omit<Person, "id">>(() => {
    if (person) {
      const { id: _id, ...rest } = person;
      return { ...EMPTY, ...rest };
    }
    return { ...EMPTY };
  });

  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const addSpouse = (id: string) => {
    if (!id || form.spouseIds?.includes(id)) return;
    set("spouseIds", [...(form.spouseIds ?? []), id]);
  };

  const removeSpouse = (id: string) =>
    set(
      "spouseIds",
      (form.spouseIds ?? []).filter((s) => s !== id),
    );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const id = isEdit ? person!.id : String(Date.now());
    onSave({
      id,
      ...form,
      image:
        form.image.trim() ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(form.name)}&backgroundColor=${form.gender === "male" ? "b6e3f4" : "ffd5dc"}`,
    });
  };

  const otherPeople = people.filter((p) => p.id !== (isEdit ? person!.id : ""));
  const males = otherPeople.filter((p) => p.gender === "male");
  const females = otherPeople.filter((p) => p.gender === "female");
  const availableSpouses = otherPeople.filter(
    (p) => !(form.spouseIds ?? []).includes(p.id),
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end">
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-md h-full bg-white shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-violet-50 to-blue-50">
          <h2 className="text-lg font-bold text-gray-800">
            {isEdit ? "Edit Person" : "Add New Person"}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-gray-200 flex items-center justify-center text-gray-500 text-lg"
          >
            ×
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-5"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="e.g. John Smith"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Gender <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-3">
              {(["male", "female"] as const).map((g) => (
                <label
                  key={g}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border-2 cursor-pointer text-sm font-medium transition-colors ${
                    form.gender === g
                      ? g === "male"
                        ? "border-blue-400 bg-blue-50 text-blue-700"
                        : "border-pink-400 bg-pink-50 text-pink-700"
                      : "border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="gender"
                    value={g}
                    checked={form.gender === g}
                    onChange={() => set("gender", g)}
                    className="sr-only"
                  />
                  {g === "male" ? "♂ Male" : "♀ Female"}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Profile Image URL{" "}
              <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              type="url"
              value={form.image}
              onChange={(e) => set("image", e.target.value)}
              placeholder="https://… (auto-generated if empty)"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Father
              </label>
              <select
                value={form.fatherId ?? ""}
                onChange={(e) => set("fatherId", e.target.value || undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
              >
                <option value="">— None —</option>
                {males.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mother
              </label>
              <select
                value={form.motherId ?? ""}
                onChange={(e) => set("motherId", e.target.value || undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
              >
                <option value="">— None —</option>
                {females.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Spouse(s){" "}
              <span className="text-gray-400 font-normal text-xs">
                (supports multiple marriages)
              </span>
            </label>
            <div className="space-y-2">
              {(form.spouseIds ?? []).map((sid) => {
                const sp = people.find((p) => p.id === sid);
                return (
                  <div
                    key={sid}
                    className="flex items-center justify-between px-3 py-1.5 bg-violet-50 border border-violet-200 rounded-lg text-sm"
                  >
                    <span className="text-violet-800 font-medium">
                      {sp?.name ?? sid}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeSpouse(sid)}
                      className="text-violet-400 hover:text-red-500 transition-colors ml-2 text-base leading-none"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
              {availableSpouses.length > 0 && (
                <select
                  value=""
                  onChange={(e) => addSpouse(e.target.value)}
                  className="w-full px-3 py-2 border border-dashed border-gray-300 rounded-lg text-sm text-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
                >
                  <option value="">+ Add spouse…</option>
                  {availableSpouses.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.gender})
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {isEdit && onDelete && (
            <div className="pt-2 border-t border-gray-100">
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="w-full py-2 rounded-lg border border-red-200 text-red-500 text-sm font-medium hover:bg-red-50 transition-colors"
                >
                  🗑 Delete Person
                </button>
              ) : (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3 space-y-2">
                  <p className="text-sm text-red-700 font-medium text-center">
                    Remove <strong>{person!.name}</strong> from the tree?
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="flex-1 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(person!.id)}
                      className="flex-1 py-1.5 rounded-lg bg-red-500 text-white text-sm font-semibold hover:bg-red-600"
                    >
                      Yes, Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </form>

        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-blue-500 text-white text-sm font-semibold hover:from-violet-600 hover:to-blue-600 transition-colors shadow-sm"
          >
            {isEdit ? "Save Changes" : "Add Person"}
          </button>
        </div>
      </div>
    </div>
  );
}
