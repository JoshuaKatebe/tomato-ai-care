import { NextResponse } from "next/server";
import { getPredictionRepository } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  try {
    const disease = searchParams.get("disease") ?? undefined;
    const q = searchParams.get("q") ?? undefined;

    const rawLimit = Number(searchParams.get("limit") ?? "50");
    const rawOffset = Number(searchParams.get("offset") ?? "0");
    const limit = Number.isFinite(rawLimit)
      ? Math.min(100, Math.max(1, Math.trunc(rawLimit)))
      : 50;
    const offset = Number.isFinite(rawOffset)
      ? Math.max(0, Math.trunc(rawOffset))
      : 0;

    const repository = getPredictionRepository();
    const result = await repository.list({ disease, q, limit, offset });

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[api/predictions] Failed to load predictions:", error);
    return NextResponse.json(
      { error: "Unable to retrieve prediction history." },
      { status: 500 }
    );
  }
}
