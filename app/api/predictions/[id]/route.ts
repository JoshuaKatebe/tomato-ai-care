import { NextResponse } from "next/server";
import { getPredictionRepository } from "@/lib/db";
import { getDiseaseBySlug } from "@/lib/diseases";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const repository = getPredictionRepository();
    const record = await repository.getById(id);

    if (!record) {
      return NextResponse.json(
        { error: "Prediction record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        record,
        disease: getDiseaseBySlug(record.prediction),
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("[api/predictions/[id]] GET failed:", error);
    return NextResponse.json(
      { error: "Unable to retrieve prediction record." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const repository = getPredictionRepository();
    const deleted = await repository.delete(id);

    if (!deleted) {
      return NextResponse.json(
        { error: "Prediction record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("[api/predictions/[id]] DELETE failed:", error);
    return NextResponse.json(
      { error: "Unable to delete prediction record." },
      { status: 500 }
    );
  }
}
