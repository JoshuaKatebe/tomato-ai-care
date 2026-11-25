import { NextResponse } from "next/server";
import { classifyLeafImage } from "@/lib/ai";
import { getPredictionRepository } from "@/lib/db";
import { getDiseaseBySlug } from "@/lib/diseases";
import {
  ImageValidationError,
  preprocessLeafImage,
} from "@/lib/image/preprocess";

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Request must be multipart/form-data containing an image file." },
      { status: 400 }
    );
  }

  const uploaded = formData.get("file");
  if (!(uploaded instanceof File)) {
    return NextResponse.json(
      { error: "No image file provided under form field 'file'." },
      { status: 400 }
    );
  }

  try {
    const arrayBuffer = await uploaded.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const preprocessed = await preprocessLeafImage(
      buffer,
      uploaded.name,
      uploaded.type
    );

    const classification = await classifyLeafImage(preprocessed);

    const repository = getPredictionRepository();
    const record = await repository.create({
      imageName: preprocessed.sanitizedFileName,
      prediction: classification.prediction,
      confidence: classification.confidence,
      topCandidates: classification.topCandidates,
      observations: classification.observations,
      isLeafDetected: classification.isLeafDetected,
      provider: classification.provider,
      modelId: classification.modelId,
      imageThumbnail: preprocessed.thumbnailDataUrl,
      fileSizeBytes: preprocessed.fileSizeBytes,
    });

    const disease = getDiseaseBySlug(record.prediction);

    return NextResponse.json(
      {
        record,
        disease,
        latencyMs: classification.latencyMs,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof ImageValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    console.error("[api/predict] Classification failed:", error);
    return NextResponse.json(
      {
        error:
          "Leaf analysis failed due to an internal processing error. Please try again.",
      },
      { status: 500 }
    );
  }
}
