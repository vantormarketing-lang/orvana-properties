import { storageClient } from "../_lib/storage.js";

const KEY = "__orvana_storage_test__/orvana-preview.svg";
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="420" viewBox="0 0 720 420">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#183c32"/><stop offset="1" stop-color="#315b4c"/></linearGradient></defs>
<rect width="720" height="420" rx="28" fill="url(#g)"/>
<circle cx="590" cy="90" r="115" fill="#d9c49b" opacity=".12"/>
<text x="360" y="176" text-anchor="middle" font-family="Arial,sans-serif" font-size="62" letter-spacing="12" fill="#ead9b8">ORVANA</text>
<path d="M235 210H485" stroke="#d9c49b" stroke-width="2" opacity=".8"/>
<text x="360" y="268" text-anchor="middle" font-family="Arial,sans-serif" font-size="24" fill="#fff">NEON STORAGE TEST</text>
<text x="360" y="312" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" fill="#d9e4dc">Upload + read verified</text>
</svg>`;

export async function onRequestGet({ env }) {
  let stage = "configure";
  try {
    const storage = storageClient(env);
    const bytes = new TextEncoder().encode(SVG);
    stage = "put";
    await storage.putObject(KEY, bytes, "image/svg+xml", "no-store");
    stage = "get";
    const object = await storage.getObject(KEY);
    const verified = await object.arrayBuffer();
    if (verified.byteLength !== bytes.byteLength) throw new Error("storage_size_mismatch");
    return new Response(verified, {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "no-store, max-age=0",
        "X-ORVANA-Storage-Test": "upload-and-read-ok"
      }
    });
  } catch (error) {
    const detail = { stage, error: String(error?.message || error?.name || "unknown").slice(0, 300), status: Number(error?.status || 0) || null };
    console.error("orvana_storage_preview_failed", detail);
    return Response.json({ ok: false, error: "storage_test_failed", detail }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
