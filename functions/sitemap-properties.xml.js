import { neon } from "@neondatabase/serverless";
import { xmlEscape, xmlResponse } from "./_lib/seo-pages.js";

export async function onRequestGet({ env }) {
  if (!env.DATABASE_URL) return xmlResponse('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
  try {
    const sql = neon(env.DATABASE_URL);
    const [properties, cities] = await Promise.all([
      sql`SELECT slug, updated_at, published_at FROM properties WHERE public_status='published' AND slug IS NOT NULL AND slug NOT LIKE 'orvana-test-%' AND governorate IN ('Menoufia','Qalyubia') ORDER BY published_at DESC NULLS LAST LIMIT 1000`,
      sql`SELECT governorate, city, MAX(updated_at) AS updated_at FROM properties WHERE public_status='published' AND slug NOT LIKE 'orvana-test-%' AND city IS NOT NULL AND city<>'' AND governorate IN ('Menoufia','Qalyubia') GROUP BY governorate,city ORDER BY governorate,city LIMIT 200`
    ]);
    const propertyUrls = properties.map((p) => `<url><loc>https://orvana-pro.pages.dev/property/${encodeURIComponent(p.slug)}</loc>${p.updated_at || p.published_at ? `<lastmod>${new Date(p.updated_at || p.published_at).toISOString()}</lastmod>` : ""}</url>`).join("");
    const cityUrls = cities.map((c) => {
      const region = c.governorate === "Menoufia" ? "menoufia" : "qalyubia";
      return `<url><loc>https://orvana-pro.pages.dev/${region}/${encodeURIComponent(c.city)}</loc>${c.updated_at ? `<lastmod>${new Date(c.updated_at).toISOString()}</lastmod>` : ""}</url>`;
    }).join("");
    return xmlResponse(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${propertyUrls}${cityUrls}</urlset>`);
  } catch (error) {
    console.error("property_sitemap_failed", error?.message);
    return new Response("Sitemap unavailable", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
}
