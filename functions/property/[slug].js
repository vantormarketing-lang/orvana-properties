import { neon } from "@neondatabase/serverless";
import { escapeHtml, htmlPage, htmlResponse } from "../_lib/seo-pages.js";

export async function onRequestGet({ params, env }) {
  if (!env.DATABASE_URL) return new Response("Not configured", { status: 503 });
  const slug = String(params.slug || "").trim();
  if (!slug || slug.length > 180 || !/^[\p{L}\p{N}-]+$/u.test(slug)) return new Response("Not found", { status: 404 });
  try {
    const sql = neon(env.DATABASE_URL);
    const rows = await sql`
      SELECT p.id,p.title,p.slug,p.description,p.location_text,p.governorate,p.city,
             p.property_type,p.deal_type,p.price,p.currency,p.area_sqm,p.bedrooms,p.bathrooms,
             p.updated_at,p.published_at,
             (SELECT '/api/media/' || pm.storage_key FROM property_media pm
              WHERE pm.property_id=p.id AND pm.is_cover=true ORDER BY pm.sort_order LIMIT 1) AS cover_url,
             COALESCE((SELECT json_agg('/api/media/' || pm.storage_key ORDER BY pm.is_cover DESC,pm.sort_order)
              FROM property_media pm WHERE pm.property_id=p.id AND pm.media_type='image'),'[]'::json) AS images
      FROM properties p WHERE p.slug=${slug} AND p.public_status='published' LIMIT 1
    `;
    if (!rows.length) return new Response("Property not found", { status: 404, headers: { "X-Robots-Tag": "noindex" } });
    const p = rows[0];
    const canonical = "https://orvana-pro.pages.dev/property/" + encodeURIComponent(p.slug);
    const title = (p.title || "عقار") + " | " + (p.deal_type === "rent" ? "للإيجار" : "للبيع") + " في " + (p.city || p.location_text || "مصر") + " | ORVANA PROPERTIES";
    const details = [p.location_text, p.city, p.governorate === "Menoufia" ? "المنوفية" : p.governorate === "Qalyubia" ? "القليوبية" : "", p.area_sqm ? Number(p.area_sqm) + " متر مربع" : "", p.bedrooms ? Number(p.bedrooms) + " غرف" : ""].filter(Boolean);
    const price = p.price == null ? "السعر عند الاستفسار" : new Intl.NumberFormat("ar-EG").format(Number(p.price)) + " " + (p.currency || "EGP");
    const description = (p.description || "تفاصيل العقار ومعلومات الموقع والمساحة متاحة عبر فريق ORVANA PROPERTIES.") .replace(/\\s+/g, " ").slice(0, 260);
    const image = p.cover_url ? "https://orvana-pro.pages.dev" + p.cover_url : "https://orvana-pro.pages.dev/social-preview.jpg";
    const images = Array.isArray(p.images) ? p.images : [];
    const schema = {
      "@context": "https://schema.org",
      "@type": "RealEstateListing",
      "name": p.title,
      "description": description,
      "url": canonical,
      "image": images.length ? images.map((x) => "https://orvana-pro.pages.dev" + x) : [image],
      "datePosted": p.published_at || undefined,
      "dateModified": p.updated_at || undefined,
      "address": { "@type": "PostalAddress", "addressLocality": p.city || p.location_text, "addressRegion": p.governorate === "Menoufia" ? "المنوفية" : p.governorate === "Qalyubia" ? "القليوبية" : undefined, "addressCountry": "EG" },
      "offers": { "@type": "Offer", "price": p.price == null ? undefined : Number(p.price), "priceCurrency": p.currency || "EGP", "availability": "https://schema.org/InStock", "url": canonical },
      "provider": { "@type": "RealEstateAgent", "name": "ORVANA PROPERTIES", "url": "https://orvana-pro.pages.dev/" }
    };
    const gallery = images.slice(0, 8).map((src, i) => `<div class="item"><img src="${escapeHtml(src)}" alt="${escapeHtml(p.title)} - صورة ${i + 1}" loading="${i ? "lazy" : "eager"}"></div>`).join("");
    const body = `<div class="hero"><p class="eyebrow">ORVANA PROPERTIES · تفاصيل العقار</p><h1>${escapeHtml(p.title)}</h1><p class="muted">${escapeHtml(details.join(" · "))}</p><p class="price">${escapeHtml(price)}</p><a class="btn" href="/#inquiry">استفسر عن العقار</a><a class="btn alt" href="/#listings">كل العقارات</a></div>
      <section><h2>تفاصيل العقار</h2><p>${escapeHtml(description)}</p><p class="muted">${escapeHtml(details.join(" · "))}</p></section>
      ${gallery ? `<section><h2>صور العقار</h2><div class="grid">${gallery}</div></section>` : ""}
      <section><h2>تواصل مع ORVANA PROPERTIES</h2><p class="muted">للاستفسار عن السعر والتفاصيل أو تنسيق موعد المعاينة، أرسل طلبك إلى فريقنا.</p><a class="btn" href="/#inquiry">إرسال استفسار</a></section>`;
    const inTargetRegion = ["Menoufia", "Qalyubia"].includes(p.governorate);
    const isTestListing = String(p.slug || "").startsWith("orvana-test-");
    const robots = isTestListing || !inTargetRegion ? "noindex,nofollow" : "index,follow,max-image-preview:large";
    return htmlResponse(htmlPage({ title, description, canonical, image, schema, body, robots }));
  } catch (error) {
    console.error("seo_property_page_failed", error?.message);
    return new Response("Temporarily unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
