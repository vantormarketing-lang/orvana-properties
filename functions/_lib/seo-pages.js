export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

export function jsonForHtml(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

export function htmlPage({ title, description, canonical, image, robots = "index,follow,max-image-preview:large", schema, body }) {
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description);
  const safeCanonical = escapeHtml(canonical);
  const safeImage = escapeHtml(image || "https://orvana-pro.pages.dev/social-preview.jpg");
  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0d0a08"><meta name="robots" content="${escapeHtml(robots)}">
<title>${safeTitle}</title><meta name="description" content="${safeDescription}">
<link rel="canonical" href="${safeCanonical}"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website"><meta property="og:site_name" content="ORVANA PROPERTIES"><meta property="og:locale" content="ar_EG">
<meta property="og:title" content="${safeTitle}"><meta property="og:description" content="${safeDescription}"><meta property="og:url" content="${safeCanonical}"><meta property="og:image" content="${safeImage}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${safeTitle}"><meta name="twitter:description" content="${safeDescription}"><meta name="twitter:image" content="${safeImage}">
<script type="application/ld+json">${jsonForHtml(schema)}</script>
<style>
:root{color-scheme:dark;--bg:#0d0a08;--panel:#17120f;--orange:#ff922b;--cream:#f4eadc;--muted:#b8a99b}*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 80% 0%,#3b2115 0,transparent 42%),var(--bg);color:var(--cream);font-family:Arial,sans-serif;line-height:1.8}.wrap{width:min(1040px,calc(100% - 32px));margin:auto}header,footer{padding:20px 0;border-bottom:1px solid #ffffff20}header a,footer a{color:var(--orange);text-decoration:none}.brand{font-weight:900;letter-spacing:4px;font-size:21px}.hero{padding:45px 0 28px}h1{font-size:clamp(28px,5vw,48px);line-height:1.3;margin:8px 0 14px}.muted{color:var(--muted)}.eyebrow{color:var(--orange);letter-spacing:2px;font-size:12px;font-weight:700}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin:24px 0}.item{overflow:hidden;border:1px solid #ffffff20;border-radius:18px;background:#17120f}.item img{width:100%;height:190px;object-fit:cover;display:block}.item-copy{padding:16px}.item h2,.item h3{margin:0 0 8px;font-size:18px}.price{color:var(--orange);font-weight:800}.btn{display:inline-block;margin:8px 6px 8px 0;padding:10px 18px;border-radius:99px;background:var(--orange);color:#1b1009;text-decoration:none;font-weight:800}.btn.alt{background:#ffffff12;color:var(--cream);border:1px solid #ffffff25}section{padding:24px 0;border-top:1px solid #ffffff18}footer{border-top:1px solid #ffffff20;border-bottom:0;color:var(--muted)}@media(max-width:600px){.hero{padding-top:30px}.item img{height:170px}}
</style></head><body><div class="wrap"><header><a class="brand" href="/">ORVANA PROPERTIES</a> <a href="/#listings">العقارات</a></header><main>${body}</main><footer>© 2026 ORVANA PROPERTIES · Founder: Adham · <a href="/privacy">سياسة الخصوصية</a></footer></div></body></html>`;
}

export function htmlResponse(html, status = 200, extraHeaders = {}) {
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=60, s-maxage=180", ...extraHeaders } });
}

export function xmlResponse(xml) {
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=0, must-revalidate" } });
}

export function xmlEscape(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
  })[char]);
}
