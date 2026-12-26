import { neon } from "@neondatabase/serverless";
import { storageClient } from "../../../../_lib/storage.js";
import { requireUser } from "../../../../_lib/admin-auth.js";

export async function onRequestGet({ request, env }) {
  if (!env.DATABASE_URL) return new Response("Not configured", { status: 503 });
  const auth = await requireUser(request, env, ["owner_admin", "reviewer", "sales_agent"]);
  if (auth.error) return new Response("Unauthorized", { status: 401 });
  const prefix = "/api/admin/media/preview/";
  const raw = new URL(request.url).pathname.slice(prefix.length);
  let key;
  try { key = decodeURIComponent(raw); } catch { return new Response("Not found", { status: 404 }); }
  if (!/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp|mp4|webm)$/i.test(key)) return new Response("Not found", { status: 404 });
  try {
    const sql = neon(env.DATABASE_URL);
    const rows = auth.user.role === "sales_agent" ? await sql`SELECT pm.media_type FROM property_media pm JOIN properties p ON p.id=pm.property_id WHERE pm.storage_key=${key} AND p.public_status='published' LIMIT 1` : await sql`SELECT pm.media_type FROM property_media pm WHERE pm.storage_key=${key} LIMIT 1`;
    if (!rows.length) return new Response("Not found", { status: 404 });
    const storage = storageClient(env);
    const object = await storage.getObject(key);
    const extension = key.split(".").pop().toLowerCase();
    const fallback = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", mp4: "video/mp4", webm: "video/webm" }[extension];
    const headers = new Headers({
      "Content-Type": object.headers.get("Content-Type") || fallback,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff"
    });
    const length = object.headers.get("Content-Length");
    if (length) headers.set("Content-Length", length);
    return new Response(object.body, { headers });
  } catch (error) {
    console.error("admin_media_preview_failed", error?.message);
    return new Response("Unavailable", { status: 503 });
  }
}
