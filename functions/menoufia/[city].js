import { neon } from "@neondatabase/serverless";
import { escapeHtml, htmlPage, htmlResponse } from "../_lib/seo-pages.js";

export async function onRequestGet({ params, env }) {
  if (!env.DATABASE_URL) return new Response("Not configured", { status: 503 });
  let city; try { city = decodeURIComponent(params.city || "").replace(/\\/+$/, "").trim(); } catch { return new Response("Not found", { status: 404 }); }
  if (!city || city.length > 100) return new Response("Not found", { status: 404 });
  try {
    const sql = neon(env.DATABASE_URL);
    const rows = await sql`SELECT p.id,p.title,p.slug,p.description,p.location_text,p.price,p.currency,p.deal_type,p.area_sqm,p.bedrooms,
      (SELECT '/api/media/' || pm.storage_key FROM property_media pm WHERE pm.property_id=p.id AND pm.is_cover=true ORDER BY pm.sort_order LIMIT 1) AS cover_url
      FROM properties p WHERE p.public_status='published' AND p.slug NOT LIKE 'orvana-test-%' AND p.governorate='Menoufia' AND p.city=${city}
      ORDER BY p.is_featured DESC,p.published_at DESC NULLS LAST LIMIT 60`;
    const canonical = "https://orvana-pro.pages.dev/menoufia/" + encodeURIComponent(city);
    const title = "عقارات للبيع والإيجار في " + city + "، المنوفية | ORVANA PROPERTIES";
    const description = "تصفح العقارات المنشورة للبيع والإيجار في " + city + " بمحافظة المنوفية مع ORVANA PROPERTIES. اطلع على تفاصيل العقارات المتاحة وأرسل استفسارك لفريقنا.";
    const schema = { "@context":"https://schema.org","@type":"CollectionPage","name":title,"description":description,"url":canonical,"inLanguage":"ar-EG","isPartOf":{"@type":"WebSite","name":"ORVANA PROPERTIES","url":"https://orvana-pro.pages.dev/"},"about":{"@type":"City","name":city,"containedInPlace":{"@type":"AdministrativeArea","name":"محافظة المنوفية"}} };
    const cards = rows.map(p => `<article class="item">${p.cover_url ? `<img src="${escapeHtml(p.cover_url)}" alt="${escapeHtml(p.title)} في ${escapeHtml(city)}" loading="lazy">` : ""}<div class="item-copy"><h2>${escapeHtml(p.title)}</h2><p class="muted">${escapeHtml(p.location_text || city)} · ${p.area_sqm ? Number(p.area_sqm) + " م²" : ""}</p><p class="price">${p.price == null ? "السعر عند الاستفسار" : escapeHtml(new Intl.NumberFormat("ar-EG").format(Number(p.price)) + " " + (p.currency || "EGP"))} · ${p.deal_type === "rent" ? "إيجار" : "بيع"}</p><a class="btn" href="/property/${encodeURIComponent(p.slug)}">تفاصيل العقار</a></div></article>`).join("");
    const body = `<div class="hero"><p class="eyebrow">ORVANA PROPERTIES · المنوفية</p><h1>عقارات ${escapeHtml(city)} للبيع والإيجار</h1><p class="muted">${escapeHtml(description)}</p><a class="btn" href="/#inquiry">اطلب مساعدة في البحث</a><a class="btn alt" href="/menoufia/">كل مناطق المنوفية</a></div><section><h2>العقارات المنشورة في ${escapeHtml(city)}</h2>${rows.length ? `<div class="grid">${cards}</div>` : "<p class=\"muted\">لا توجد إعلانات منشورة في هذه المنطقة حاليًا. يمكنك إرسال طلب بحث وسيتابع فريق ORVANA معك عند توفر عقار مناسب.</p>"}</section>`;
    return htmlResponse(htmlPage({ title, description, canonical, schema, body, robots: rows.length ? "index,follow,max-image-preview:large" : "noindex,follow" }), 200);
  } catch (error) { console.error("menoufia_city_page_failed", error?.message); return new Response("Temporarily unavailable", { status:503 }); }
}
