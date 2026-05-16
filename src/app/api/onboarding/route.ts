import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest, createToken } from "@/lib/auth";
import {
  getUserById,
  updateUserPersonId,
  getGlobalFamily,
  saveGlobalFamily,
} from "@/lib/db";
import type { Person } from "@/data/familyData";

export async function POST(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = getUserById(payload.userId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const {
      existingPersonId, // if user selects themselves from existing tree
      name,
      gender,
      dob,
      fatherId,
      motherId,
      spouseId,
    } = body as {
      existingPersonId?: string;
      name?: string;
      gender?: "male" | "female";
      dob?: string;
      fatherId?: string;
      motherId?: string;
      spouseId?: string;
    };

    const people = getGlobalFamily();
    let personId: string;

    if (existingPersonId) {
      // Link user to an existing person node
      const existing = people.find((p) => p.id === existingPersonId);
      if (!existing) {
        return NextResponse.json(
          { error: "Person not found in family tree" },
          { status: 404 },
        );
      }
      personId = existingPersonId;
      // Mark the person as linked to this user
      const idx = people.findIndex((p) => p.id === existingPersonId);
      people[idx] = { ...people[idx], userId: payload.userId };
    } else {
      // Create a new person node
      if (!name || !gender) {
        return NextResponse.json(
          { error: "Name and gender are required" },
          { status: 400 },
        );
      }
      personId = Date.now().toString();
      const newPerson: Person = {
        id: personId,
        name,
        gender,
        image: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}&backgroundColor=${gender === "male" ? "b6e3f4" : "ffd5dc"}`,
        fatherId: fatherId || undefined,
        motherId: motherId || undefined,
        spouseIds: spouseId ? [spouseId] : [],
        userId: payload.userId,
        dob: dob || undefined,
      };
      people.push(newPerson);

      // Sync spouse relationship bidirectionally
      if (spouseId) {
        const spouseIdx = people.findIndex((p) => p.id === spouseId);
        if (spouseIdx !== -1) {
          const spouse = people[spouseIdx];
          if (!(spouse.spouseIds ?? []).includes(personId)) {
            people[spouseIdx] = {
              ...spouse,
              spouseIds: [...(spouse.spouseIds ?? []), personId],
            };
          }
        }
      }
    }

    saveGlobalFamily(people);
    updateUserPersonId(payload.userId, personId);

    // Re-issue JWT with personId
    const newToken = createToken({
      userId: payload.userId,
      username: payload.username,
      role: payload.role,
      personId,
    });

    const res = NextResponse.json({ success: true, personId });
    res.cookies.set("auth_token", newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return res;
  } catch (err) {
    console.error("Onboarding error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
