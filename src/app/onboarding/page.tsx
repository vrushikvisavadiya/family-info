"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import type { Person } from "@/data/familyData";

type Mode = "select" | "new";

function OnboardingForm({ defaultName }: { defaultName: string }) {
  const { refresh } = useAuth();
  const router = useRouter();

  const [people, setPeople] = useState<Person[]>([]);
  const [mode, setMode] = useState<Mode>("select");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [existingPersonId, setExistingPersonId] = useState("");
  const [name, setName] = useState(defaultName);
  const [gender, setGender] = useState<"male" | "female">("male");
  const [dob, setDob] = useState("");
  const [fatherId, setFatherId] = useState("");
  const [motherId, setMotherId] = useState("");
  const [spouseId, setSpouseId] = useState("");

  useEffect(() => {
    fetch("/api/family")
      .then((r) => r.json())
      .then((d) => setPeople(d.familyData ?? []));
  }, []);

  const males = people.filter((p) => p.gender === "male");
  const females = people.filter((p) => p.gender === "female");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const body =
        mode === "select"
          ? { existingPersonId }
          : {
              name,
              gender,
              dob: dob || undefined,
              fatherId: fatherId || undefined,
              motherId: motherId || undefined,
              spouseId: spouseId || undefined,
            };

      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        return;
      }

      await refresh();
      window.location.href = "/";
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
      {/* Mode tabs */}
      <div className="flex border-b border-gray-800">
        <button
          type="button"
          onClick={() => setMode("select")}
          className={`flex-1 py-3.5 text-sm font-medium transition-colors ${
            mode === "select"
              ? "text-white bg-gray-800 border-b-2 border-violet-500"
              : "text-gray-400 hover:text-gray-200"
          }`}
        >
          I&apos;m already in the tree
        </button>
        <button
          type="button"
          onClick={() => setMode("new")}
          className={`flex-1 py-3.5 text-sm font-medium transition-colors ${
            mode === "new"
              ? "text-white bg-gray-800 border-b-2 border-violet-500"
              : "text-gray-400 hover:text-gray-200"
          }`}
        >
          Add me to the tree
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {mode === "select" ? (
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Select yourself from the family tree
            </label>
            <select
              value={existingPersonId}
              onChange={(e) => setExistingPersonId(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
            >
              <option value="">— Choose your name —</option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.gender}){p.userId ? " ✓ linked" : ""}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1.5">
              People marked ✓ are already linked to another account.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Full name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Your full name"
                  className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) =>
                    setGender(e.target.value as "male" | "female")
                  }
                  className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Date of birth{" "}
                  <span className="text-gray-500">(optional)</span>
                </label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Father <span className="text-gray-500">(optional)</span>
              </label>
              <select
                value={fatherId}
                onChange={(e) => setFatherId(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
              >
                <option value="">— Not in tree / Unknown —</option>
                {males.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Mother <span className="text-gray-500">(optional)</span>
              </label>
              <select
                value={motherId}
                onChange={(e) => setMotherId(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
              >
                <option value="">— Not in tree / Unknown —</option>
                {females.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Spouse <span className="text-gray-500">(optional)</span>
              </label>
              <select
                value={spouseId}
                onChange={(e) => setSpouseId(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
              >
                <option value="">— Not in tree / Unknown —</option>
                {(gender === "female" ? males : females).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        {error && (
          <div className="bg-red-900/40 border border-red-700 text-red-300 text-sm px-4 py-2.5 rounded-lg">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || (mode === "select" && !existingPersonId)}
          className="w-full py-2.5 bg-violet-600 hover:bg-violet-500 disabled:bg-violet-800 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
        >
          {submitting ? "Saving…" : "Continue to Family Tree →"}
        </button>
      </form>
    </div>
  );
}

export default function OnboardingPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-gray-400">Loading…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center mx-auto mb-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="white"
              className="w-7 h-7"
            >
              <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">
            Welcome, {user.username}!
          </h1>
          <p className="text-gray-400 mt-1 text-sm">
            Let&apos;s find you in the family tree or add yourself.
          </p>
        </div>

        {/* Key forces re-mount when username is known, so defaultName is correct */}
        <OnboardingForm key={user.username} defaultName={user.username} />
      </div>
    </div>
  );
}
