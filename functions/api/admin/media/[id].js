import { neon } from "@neondatabase/serverless";
import { storageClient } from "../../../_lib/storage.js";
import { requireUser, sameOrigin, json, fail, audit } from "../../../_lib/admin-auth.js";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function onRequest({ request, env, params }) {
  if (!env.DATABASE_URL) return fail("database_not_configured", 503);
  if (!sameOrigin(request)) return fail("origin_not_allowed", 403);
  const auth = await requireUser(request, env, ["owner_admin"]);
  if (auth.error) return auth.error;
  const mediaId = String(params?.id || "");
  if (!uuid.test(mediaId)) return fail("invalid_media_id", 400);
  const sql = neon(env.DATABASE_URL);

  if (request.method === "PATCH") {
    let body;
    try { body = await request.json(); } catch { return fail("invalid_json"); }
    if (body.action !== "set_cover") return fail("invalid_media_action");
    const media = await sql`SELECT id, property_id, media_type FROM property_media WHERE id=${mediaId} LIMIT 1`;
    if (!media.length) return fail("media_not_found", 404);
    if (media[0].media_type !== "image") return fail("cover_must_be_image", 409);
    const updated = await sql`UPDATE property_media SET is_cover=(id=${mediaId}) WHERE property_id=${media[0].property_id} RETURNING id,property_id,is_cover`;
    const selected = updated.find((item) => item.id === mediaId);
    if (!selected) return fail("media_not_found", 404);
    await audit(sql, auth.user, "property_media_cover_changed", "property", media[0].property_id, { media_id: mediaId });
    return json({ media: selected });
  }

  if (request.method === "DELETE") {
    const media = await sql`SELECT id,property_id,storage_key,media_type,is_cover FROM property_media WHERE id=${mediaId} LIMIT 1`;
    if (!media.length) return fail("media_not_found", 404);
    const rows = await sql`DELETE FROM property_media WHERE id=${mediaId} RETURNING id,property_id`;
    if (!rows.length) return fail("media_record_delete_failed", 500);
    if (media[0].is_cover) {
      await sql`WITH next_cover AS (
        SELECT id FROM property_media
        WHERE property_id=${media[0].property_id} AND media_type='image'
        ORDER BY sort_order,created_at LIMIT 1
      )
      UPDATE property_media SET is_cover=(id IN (SELECT id FROM next_cover))
      WHERE property_id=${media[0].property_id}`;
    }
    let storageCleanupPending = false;
    try {
      const storage = storageClient(env);
      await storage.deleteObject(media[0].storage_key);
    } catch (error) {
      storageCleanupPending = true;
      console.error("property_media_object_cleanup_pending", error?.message);
    }
    await audit(sql, auth.user, storageCleanupPending ? "property_media_deleted_object_cleanup_pending" : "property_media_deleted", "property", media[0].property_id, { media_id: mediaId });
    return json({ deleted: true, storage_cleanup_pending: storageCleanupPending });
  }

  return fail("method_not_allowed", 405);
}
