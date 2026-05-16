import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { getGlobalFamily, saveGlobalFamily } from "@/lib/db";

export async function GET(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ familyData: getGlobalFamily() });
}

export async function POST(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Only admin can overwrite the full tree
  if (payload.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { familyData } = await req.json();
    if (!Array.isArray(familyData)) {
      return NextResponse.json(
        { error: "familyData must be an array" },
        { status: 400 },
      );
    }

    saveGlobalFamily(familyData);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Family save error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
