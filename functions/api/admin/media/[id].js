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
    const media = await sql`SELECT id, property_id FROM property_media WHERE id=${mediaId} LIMIT 1`;
    if (!media.length) return fail("media_not_found", 404);
    await sql`UPDATE property_media SET is_cover=false WHERE property_id=${media[0].property_id}`;
    const updated = await sql`UPDATE property_media SET is_cover=true WHERE id=${mediaId} RETURNING id,property_id,is_cover`;
    await audit(sql, auth.user, "property_media_cover_changed", "property", media[0].property_id, { media_id: mediaId });
    return json({ media: updated[0] });
  }

  if (request.method === "DELETE") {
    const rows = await sql`DELETE FROM property_media WHERE id=${mediaId} RETURNING id,property_id,storage_key`;
    if (!rows.length) return fail("media_not_found", 404);
    try {
      const storage = storageClient(env);
      await storage.deleteObject(rows[0].storage_key);
    } catch (error) {
      console.error("property_media_object_delete_failed", error?.message);
      await audit(sql, auth.user, "property_media_record_deleted_object_cleanup_pending", "property", rows[0].property_id, { media_id: mediaId });
      return json({ deleted: true, storage_cleanup_pending: true });
    }
    await sql`UPDATE property_media SET is_cover=true WHERE property_id=${rows[0].property_id} AND id=(SELECT id FROM property_media WHERE property_id=${rows[0].property_id} ORDER BY sort_order,created_at LIMIT 1) AND NOT EXISTS (SELECT 1 FROM property_media WHERE property_id=${rows[0].property_id} AND is_cover=true)`;
    await audit(sql, auth.user, "property_media_deleted", "property", rows[0].property_id, { media_id: mediaId });
    return json({ deleted: true });
  }

  return fail("method_not_allowed", 405);
}
