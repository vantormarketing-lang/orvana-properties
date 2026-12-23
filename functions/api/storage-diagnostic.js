import { PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { storageClient } from "../_lib/storage.js";

const KEY = "_diagnostics/orvana-storage-test.svg";

export async function onRequestGet({ env }) {
  let storage;
  try {
    storage = storageClient(env);
  } catch {
    return Response.json({ ok: false, stage: "config", error: "neon_storage_not_configured" }, { status: 503 });
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="560" viewBox="0 0 900 560">
    <rect width="900" height="560" fill="#f2efe5"/>
    <rect x="70" y="60" width="760" height="440" rx="34" fill="#14372d"/>
    <text x="130" y="205" fill="#eee2c1" font-family="Arial,sans-serif" font-size="58" font-weight="700">ORVANA PRO</text>
    <text x="130" y="295" fill="#ffffff" font-family="Arial,sans-serif" font-size="42">NEON STORAGE TEST</text>
    <text x="130" y="365" fill="#dce6dc" font-family="Arial,sans-serif" font-size="26">Uploaded through Cloudflare Pages</text>
    <text x="130" y="420" fill="#dce6dc" font-family="Arial,sans-serif" font-size="20">Private bucket • diagnostic image</text>
  </svg>`;
  try {
    await storage.client.send(new PutObjectCommand({
      Bucket: storage.bucket,
      Key: KEY,
      Body: new TextEncoder().encode(svg),
      ContentType: "image/svg+xml; charset=utf-8",
      CacheControl: "no-store",
    }));
  } catch (error) {
    console.error("storage_diagnostic_put_failed", error?.name, error?.message);
    return Response.json({ ok: false, stage: "put", error: error?.name || "upload_failed" }, { status: 502 });
  }

  try {
    const object = await storage.client.send(new GetObjectCommand({
      Bucket: storage.bucket,
      Key: KEY,
    }));
    if (!object.Body) return Response.json({ ok: false, stage: "get", error: "empty_object_body" }, { status: 502 });
    return new Response(object.Body, {
      headers: {
        "Content-Type": object.ContentType || "image/svg+xml",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("storage_diagnostic_get_failed", error?.name, error?.message);
    return Response.json({ ok: false, stage: "get", error: error?.name || "download_failed" }, { status: 502 });
  }
}
