import { PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { storageClient } from "../_lib/storage.js";

const PNG = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lXcAAAAASUVORK5CYII="), c => c.charCodeAt(0));

export async function onRequestPost({ request, env }) {
  if (!env.OWNER_SETUP_TOKEN) return new Response("Test is not configured", { status: 503 });
  const supplied = request.headers.get("x-owner-setup-token") || "";
  if (supplied.length !== env.OWNER_SETUP_TOKEN.length || supplied !== env.OWNER_SETUP_TOKEN) {
    return new Response("Unauthorized", { status: 401 });
  }

  let storage;
  try { storage = storageClient(env); }
  catch { return new Response("Neon Storage is not configured", { status: 503 }); }

  const key = `__orvana_storage_test__/${crypto.randomUUID()}.png`;
  try {
    await storage.client.send(new PutObjectCommand({
      Bucket: storage.bucket, Key: key, Body: PNG,
      ContentType: "image/png", ContentLength: PNG.byteLength,
      Metadata: { purpose: "temporary-storage-connectivity-test" }
    }));

    const object = await storage.client.send(new GetObjectCommand({ Bucket: storage.bucket, Key: key }));
    if (!object.Body) throw new Error("uploaded_object_could_not_be_read");
    const bytes = await object.Body.transformToByteArray();
    if (bytes.byteLength !== PNG.byteLength) throw new Error("uploaded_object_size_mismatch");

    return Response.json({
      ok: true,
      uploaded: true,
      readable: true,
      bytes: bytes.byteLength,
      contentType: object.ContentType || "image/png",
      note: "Temporary test image verified in Neon Storage. It is not attached to a property."
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("orvana_storage_test_failed", error?.message);
    try { await storage.client.send(new DeleteObjectCommand({ Bucket: storage.bucket, Key: key })); } catch {}
    return Response.json({ ok: false, error: "storage_test_failed" }, { status: 502 });
  }
}
