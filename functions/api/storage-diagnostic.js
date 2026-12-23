import { PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { storageClient } from "../_lib/storage.js";

const KEY = "_diagnostics/orvana-storage-test.svg";

function page(message = "") {
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ORVANA PRO Storage Test</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f2efe5;font:16px Arial,sans-serif;color:#14372d}.card{width:min(440px,calc(100% - 40px));box-sizing:border-box;padding:30px;border-radius:22px;background:white;box-shadow:0 12px 40px #14372d18}h1{margin-top:0}input,button{box-sizing:border-box;width:100%;padding:13px;margin-top:12px;border:1px solid #ccd4ca;border-radius:10px;font-size:15px}button{background:#14372d;color:white;border:0;font-weight:700;cursor:pointer}.note{color:#52645a;font-size:13px;line-height:1.5}.message{color:#9b3b2c}</style><main class="card"><h1>ORVANA PRO</h1><p>Neon Storage connection test</p><p class="note">Enter the existing setup token here. It is sent only to this ORVANA PRO domain and is not saved in the page.</p><form method="post"><input name="setupToken" type="password" autocomplete="off" required placeholder="Owner setup token"><button type="submit">Upload and verify test image</button></form><p class="message">${message}</p></main></html>`, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}

export async function onRequestGet({ env }) {
  if (!env.OWNER_SETUP_TOKEN) return Response.json({ ok: false, error: "owner_setup_token_not_configured" }, { status: 503 });
  return page();
}

export async function onRequestPost({ request, env }) {
  if (!env.OWNER_SETUP_TOKEN) return Response.json({ ok: false, error: "owner_setup_token_not_configured" }, { status: 503 });
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) return new Response("Forbidden", { status: 403 });
  let form;
  try { form = await request.formData(); } catch { return new Response("Bad request", { status: 400 }); }
  const supplied = String(form.get("setupToken") || "");
  if (!supplied || supplied !== String(env.OWNER_SETUP_TOKEN)) return page("The token did not match. Check it and try again.");
  let storage;
  try { storage = storageClient(env); }
  catch { return Response.json({ ok: false, stage: "config", error: "neon_storage_not_configured" }, { status: 503 }); }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="560" viewBox="0 0 900 560"><rect width="900" height="560" fill="#f2efe5"/><rect x="70" y="60" width="760" height="440" rx="34" fill="#14372d"/><text x="130" y="205" fill="#eee2c1" font-family="Arial,sans-serif" font-size="58" font-weight="700">ORVANA PRO</text><text x="130" y="295" fill="#fff" font-family="Arial,sans-serif" font-size="42">NEON STORAGE TEST</text><text x="130" y="365" fill="#dce6dc" font-family="Arial,sans-serif" font-size="26">Uploaded through Cloudflare Pages</text><text x="130" y="420" fill="#dce6dc" font-family="Arial,sans-serif" font-size="20">Private bucket • diagnostic image</text></svg>`;
  try {
    await storage.client.send(new PutObjectCommand({ Bucket: storage.bucket, Key: KEY, Body: new TextEncoder().encode(svg), ContentType: "image/svg+xml", CacheControl: "no-store" }));
  } catch (error) {
    console.error("storage_diagnostic_put_failed", error?.name, error?.message);
    return Response.json({ ok: false, stage: "put", error: error?.name || "upload_failed", detail: String(error?.message || "no_message").slice(0, 240), stack: String(error?.stack || "").split("\\n").slice(0, 4).join(" | ").slice(0, 700) }, { status: 502 });
  }
  try {
    const object = await storage.client.send(new GetObjectCommand({ Bucket: storage.bucket, Key: KEY }));
    if (!object.Body) return Response.json({ ok: false, stage: "get", error: "empty_object_body" }, { status: 502 });
    return new Response(object.Body, { headers: { "Content-Type": object.ContentType || "image/svg+xml", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  } catch (error) {
    console.error("storage_diagnostic_get_failed", error?.name, error?.message);
    return Response.json({ ok: false, stage: "get", error: error?.name || "download_failed" }, { status: 502 });
  }
}
