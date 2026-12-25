import { neon } from "@neondatabase/serverless";

export async function onRequestGet({ env }) {
  if (!env.DATABASE_URL) return Response.json({ error: "database_not_configured" }, { status: 503 });
  try {
    const sql = neon(env.DATABASE_URL);
    const rows = await sql`
      SELECT p.id, p.title, p.slug, p.description, p.location_text,
             p.property_type, p.deal_type, p.price, p.currency,
             p.area_sqm, p.bedrooms, p.bathrooms, p.is_featured, p.floor_plan,
             (SELECT '/api/media/' || pm.storage_key FROM property_media pm
              WHERE pm.property_id = p.id AND pm.is_cover = true
              ORDER BY pm.sort_order LIMIT 1) AS cover_key,
             COALESCE((SELECT json_agg(json_build_object('url','/api/media/' || pm.storage_key,'media_type',pm.media_type,'alt_text',pm.alt_text,'is_cover',pm.is_cover) ORDER BY pm.is_cover DESC,pm.sort_order ASC) FROM property_media pm WHERE pm.property_id=p.id),'[]'::json) AS media
      FROM properties p
      WHERE p.public_status = 'published'
      ORDER BY p.is_featured DESC, p.published_at DESC NULLS LAST
      LIMIT 60
    `;
    return Response.json({ properties: rows }, {
      headers: { "Cache-Control": "public, max-age=60, s-maxage=120" }
    });
  } catch (error) {
    console.error("properties_list_failed", error?.message);
    return Response.json({ error: "properties_unavailable" }, { status: 500 });
  }
}
