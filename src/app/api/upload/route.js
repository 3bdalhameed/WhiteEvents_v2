// src/app/api/upload/route.js
// Receives an image file, uploads it to Cloudinary, returns public URL.
//
// Required environment variables in .env.local:
//   CLOUDINARY_CLOUD_NAME  – your Cloudinary cloud name
//   CLOUDINARY_API_KEY     – your Cloudinary API key
//   CLOUDINARY_API_SECRET  – your Cloudinary API secret

import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

export async function POST(request) {
  try {
    /* ── 1. Validate env vars ── */
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey    = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { error: "Missing CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, or CLOUDINARY_API_SECRET in environment." },
        { status: 500 }
      );
    }

    /* ── 2. Configure Cloudinary ── */
    cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });

    /* ── 3. Parse incoming file ── */
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    /* ── 4. Convert file to base64 data URI ── */
    const bytes  = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const mimeType = file.type || "image/jpeg";
    const dataUri  = `data:${mimeType};base64,${buffer.toString("base64")}`;

    /* ── 5. Upload to Cloudinary ── */
    const result = await cloudinary.uploader.upload(dataUri, {
      folder:         "whiteevents",
      resource_type:  "image",
    });

    return NextResponse.json({ url: result.secure_url, fileId: result.public_id });

  } catch (err) {
    console.error("[/api/upload] Error:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
