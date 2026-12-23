import { neon } from "@neondatabase/serverless";
import { rateLimit, sameOrigin } from "../_lib/admin-auth.js";
import { parseNumeric, MAX_MONEY } from "../_lib/validation.js";

const propertyTypes = new Map([
  ["شقة", "apartment"], ["فيلا", "villa"], ["محل تجاري", "commercial"],
  ["أرض", "land"], ["مكتب", "office"], ["أخرى", "other"], ["apartment", "apartment"],
  ["villa", "villa"], ["commercial", "commercial"], ["land", "land"], ["office", "office"], ["other", "other"]
]);
const dealTypes = new Map([["بيع", "sale"], ["إيجار", "rent"], ["sale", "sale"], ["rent", "rent"]]);

export async function onRequestPost({ request, env }) {
  if (!env.DATABASE_URL) return Response.json({ error: "database_not_configured" }, { status: 503 });
  if (!sameOrigin(request)) return Response.json({ error: "origin_not_allowed" }, { status: 403 });
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 12000) return Response.json({ error: "request_too_large" }, { status: 413 });

  let body;
  try { body = await request.json(); }
  catch { return Response.json({ error: "invalid_json" }, { status: 400 }); }

  // Honeypot: bots that fill this hidden field are silently rejected.
  if (String(body.website || "").trim()) return Response.json({ ok: true });
  const ownerName = String(body.ownerName || "").trim().slice(0, 100);
  const ownerPhone = String(body.phone || "").trim().slice(0, 30);
  const ownerEmail = String(body.email || "").trim().slice(0, 180);
  const location = String(body.location || "").trim().slice(0, 120);
  const propertyType = propertyTypes.get(String(body.propertyType || ""));
  const dealType = dealTypes.get(String(body.dealType || ""));
  const details = String(body.details || "").trim().slice(0, 1200);
  const authorization = body.authorization === true || body.authorization === "on";
  const rawPrice = String(body.price === null || body.price === undefined ? "" : body.price).replace(/[,،\s]/g, "");
  const price = rawPrice ? parseNumeric(rawPrice, MAX_MONEY) : null;

  if (!ownerName || !ownerPhone || !location || !propertyType || !dealType || !authorization)
    return Response.json({ error: "missing_or_invalid_fields" }, { status: 400 });
  if (ownerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ownerEmail)) return Response.json({ error: "invalid_email" }, { status: 400 });
  if (price !== null && Number.isNaN(price))
    return Response.json({ error: "invalid_price" }, { status: 400 });

  try {
    const sql = neon(env.DATABASE_URL);
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (!await rateLimit(sql, "owner-submission:" + ip, 5, 60)) return Response.json({ error: "rate_limited" }, { status: 429 });
    const result = await sql`
      INSERT INTO property_submissions
        (owner_name, owner_phone, owner_email, location_text, property_type, deal_type,
         asking_price, details, authorization_confirmed)
      VALUES
        (${ownerName}, ${ownerPhone}, ${ownerEmail || null}, ${location}, ${propertyType}, ${dealType},
         ${price}, ${details || null}, true)
      RETURNING id, review_status, submitted_at
    `;
    await sql`INSERT INTO notifications(member_id,event_key,category,entity_type,entity_id,title,body)
      SELECT id,'public_submission:'||${result[0].id}::text,'activity','property_submission',${result[0].id}::text,
       'طلب عقار جديد من مالك','وصل طلب جديد من مالك عقار ويحتاج إلى المراجعة.'
      FROM team_members WHERE role='owner_admin' AND is_active=true
      ON CONFLICT(member_id,event_key) DO NOTHING`;
    return Response.json({ ok: true, submission: result[0] }, { status: 201 });
  } catch (error) {
    console.error("owner_submission_failed", error?.message);
    return Response.json({ error: "submission_failed" }, { status: 500 });
  }
}
