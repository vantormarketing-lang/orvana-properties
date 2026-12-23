export async function onRequest({ env }) {
  return Response.json({
    app: "ORVANA PRO",
    version: "0.2.0",
    branch: env.CF_PAGES_BRANCH || null,
    commit: env.CF_PAGES_COMMIT_SHA || null
  }, {
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
