import { neon } from "@neondatabase/serverless";
import { xmlEscape, xmlResponse } from "./_lib/seo-pages.js";

export async function onRequestGet({ env }) {
  if (!env.DATABASE_URL) return xmlResponse('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
  try {
    const sql = neon(env.DATABASE_URL);
    const rows = await sql`SELECT slug, updated_at, published_at FROM properties WHERE public_status='published' AND slug IS NOT NULL ORDER BY published_at DESC NULLS LAST LIMIT 1000`;
    const urls = rows.map((p) => `<url><loc>https://orvana-pro.pages.dev/property/${encodeURIComponent(p.slug)}</loc>${p.updated_at || p.published_at ? `<lastmod>${new Date(p.updated_at || p.published_at).toISOString()}</lastmod>` : ""}</url>`).join("");
    return xmlResponse(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  } catch (error) {
    console.error("property_sitemap_failed", error?.message);
    return new Response("Sitemap unavailable", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
}
