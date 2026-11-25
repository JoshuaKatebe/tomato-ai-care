import { NextResponse } from "next/server";
import { getActiveAiProviderInfo } from "@/lib/ai";
import { getActiveDbProviderInfo } from "@/lib/db";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      ai: getActiveAiProviderInfo(),
      db: getActiveDbProviderInfo(),
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
