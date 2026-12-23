import { neon } from "@neondatabase/serverless";

export async function onRequestGet({ env }) {
  if (!env.DATABASE_URL) {
    return Response.json({ ok: false, database: "not_configured" }, {
      status: 503,
      headers: { "Cache-Control": "no-store" }
    });
  }

  try {
    const sql = neon(env.DATABASE_URL);
    await sql`SELECT 1 AS connected`;
    return Response.json({ ok: true, database: "connected" }, {
      headers: { "Cache-Control": "no-store" }
    });
  } catch (error) {
    console.error("database_health_check_failed", error?.message);
    return Response.json({ ok: false, database: "unavailable" }, {
      status: 503,
      headers: { "Cache-Control": "no-store" }
    });
  }
}
