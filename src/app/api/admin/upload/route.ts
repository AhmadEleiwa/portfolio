import { NextResponse } from "next/server";
import { isSameOriginRequest } from "@/lib/auth/login";
import { requireAdminSession } from "@/lib/auth/session";
import { getStorageAdapter } from "@/lib/storage";

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const ALLOWED_PDF_TYPES = new Set(["application/pdf"]);

function matchesImageSignature(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.length < 12) return false;
  if (mimeType === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
    );
  }
  if (mimeType === "image/webp") {
    const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    const webp = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    return riff === "RIFF" && webp === "WEBP";
  }
  if (mimeType === "image/avif") {
    const ftyp = String.fromCharCode(bytes[4], bytes[5], bytes[6], bytes[7]);
    return ftyp === "ftyp";
  }
  return false;
}

function matchesPdfSignature(bytes: Uint8Array): boolean {
  // "%PDF-"
  return (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form data" }, { status: 400 });
  }

  const rawKind = formData.get("kind");
  const kind = rawKind === null || rawKind === "" ? "image" : rawKind;
  if (kind !== "image" && kind !== "pdf") {
    return NextResponse.json({ error: "Invalid upload kind" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: kind === "pdf" ? "Missing PDF file" : "Missing image file" },
      { status: 400 }
    );
  }

  if (kind === "pdf") {
    if (!ALLOWED_PDF_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only PDF files are allowed." },
        { status: 400 }
      );
    }
  } else if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Only JPEG, PNG, WebP, and AVIF images are allowed." },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      {
        error:
          kind === "pdf"
            ? "PDF must be between 1 byte and 4 MB."
            : "Image must be between 1 byte and 4 MB.",
      },
      { status: 400 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (kind === "pdf") {
    if (!matchesPdfSignature(bytes)) {
      return NextResponse.json(
        { error: "File contents do not match a valid PDF document." },
        { status: 400 }
      );
    }
  } else if (!matchesImageSignature(bytes, file.type)) {
    return NextResponse.json(
      { error: "File contents do not match the declared image format." },
      { status: 400 }
    );
  }

  try {
    const adapter = getStorageAdapter();
    const uploaded = await adapter.uploadFile({
      fileName: file.name,
      contentType: file.type,
      bytes,
    });
    return NextResponse.json({ url: uploaded.url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
