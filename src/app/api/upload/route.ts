import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import { put } from "@vercel/blob";
import { NextResponse, type NextRequest } from "next/server";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "application/pdf",
]);

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided." },
        { status: 400 },
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file type. Upload PNG, JPG, WebP, SVG, GIF, or PDF." },
        { status: 400 },
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 5 MB." },
        { status: 400 },
      );
    }

    const ext = path.extname(file.name).toLowerCase() || ".png";
    const baseName = path
      .basename(file.name, ext)
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .slice(0, 40);
    const uniqueName = `${crypto.randomUUID().slice(0, 8)}-${baseName}${ext}`;

    let url: string;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      // Production (Vercel): store in Vercel Blob (public CDN URL)
      const blob = await put(`artwork/${uniqueName}`, file, {
        access: "public",
        addRandomSuffix: false,
        contentType: file.type,
        token: process.env.BLOB_READ_WRITE_TOKEN,
      });
      url = blob.url;
    } else {
      // Local development: store in public/uploads
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await fs.mkdir(uploadDir, { recursive: true });

      const buffer = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(path.join(uploadDir, uniqueName), buffer);

      const origin = request.nextUrl.origin;
      url = `${origin}/api/uploads/${uniqueName}`;
    }

    return NextResponse.json({
      url,
      filename: file.name,
      size: file.size,
      contentType: file.type,
    });
  } catch (err) {
    console.error("Upload failed:", err);
    return NextResponse.json(
      { error: "Upload failed. Please try again." },
      { status: 500 },
    );
  }
}
