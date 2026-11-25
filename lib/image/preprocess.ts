import path from "node:path";
import sharp, { type Metadata } from "sharp";

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const ALLOWED_SHARP_FORMATS = new Set(["jpeg", "png", "webp"]);

export class ImageValidationError extends Error {
  readonly status = 400;

  constructor(message: string) {
    super(message);
    this.name = "ImageValidationError";
  }
}

export interface PreprocessedLeafImage {
  inferenceBuffer: Buffer;
  inferenceMimeType: "image/jpeg";
  thumbnailDataUrl: string;
  originalWidth: number;
  originalHeight: number;
  fileSizeBytes: number;
  sanitizedFileName: string;
}

function sanitizeFileName(fileName: string): string {
  const baseName = path.basename(fileName || "leaf-sample.jpg");
  const cleaned = baseName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  return cleaned.length > 0 ? cleaned : "leaf-sample.jpg";
}

export async function preprocessLeafImage(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<PreprocessedLeafImage> {
  if (!buffer || buffer.byteLength === 0) {
    throw new ImageValidationError("Uploaded image file is empty.");
  }

  if (buffer.byteLength > MAX_IMAGE_SIZE_BYTES) {
    throw new ImageValidationError(
      "Image exceeds the 10 MB maximum file size limit."
    );
  }

  const normalizedMime = mimeType.trim().toLowerCase();
  if (normalizedMime && !ALLOWED_MIME_TYPES.has(normalizedMime)) {
    throw new ImageValidationError(
      "Unsupported file format. Please upload a JPEG, PNG, or WebP leaf image."
    );
  }

  let metadata: Metadata;
  try {
    metadata = await sharp(buffer, { failOn: "error" }).metadata();
  } catch {
    throw new ImageValidationError(
      "Invalid or corrupted image file. Unable to decode image data."
    );
  }

  if (
    !metadata.format ||
    !ALLOWED_SHARP_FORMATS.has(metadata.format) ||
    !metadata.width ||
    !metadata.height
  ) {
    throw new ImageValidationError(
      "File integrity check failed. Please select a valid JPEG, PNG, or WebP photograph."
    );
  }

  try {
    const [inferenceBuffer, thumbnailBuffer] = await Promise.all([
      sharp(buffer, { failOn: "error" })
        .rotate()
        .resize(1024, 1024, {
          fit: "inside",
          withoutEnlargement: true,
        })
        .jpeg({ quality: 85, mozjpeg: true })
        .toBuffer(),
      sharp(buffer, { failOn: "error" })
        .rotate()
        .resize(240, 240, {
          fit: "cover",
          position: "centre",
        })
        .webp({ quality: 75 })
        .toBuffer(),
    ]);

    return {
      inferenceBuffer,
      inferenceMimeType: "image/jpeg",
      thumbnailDataUrl: `data:image/webp;base64,${thumbnailBuffer.toString("base64")}`,
      originalWidth: metadata.width,
      originalHeight: metadata.height,
      fileSizeBytes: buffer.byteLength,
      sanitizedFileName: sanitizeFileName(fileName),
    };
  } catch {
    throw new ImageValidationError(
      "Unable to preprocess uploaded leaf image. The file may be truncated or corrupted."
    );
  }
}
