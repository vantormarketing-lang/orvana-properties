import { AwsClient } from "aws4fetch";

export function storageClient(env) {
  const endpoint = String(env.NEON_STORAGE_ENDPOINT || "").trim().replace(/\/+$/, "");
  const region = String(env.NEON_STORAGE_REGION || "").trim();
  const accessKeyId = String(env.NEON_STORAGE_ACCESS_KEY_ID || "").trim();
  const secretAccessKey = String(env.NEON_STORAGE_SECRET_ACCESS_KEY || "").trim();
  const bucket = String(env.NEON_STORAGE_BUCKET || "").trim();

  if (!endpoint || !region || !accessKeyId || !secretAccessKey || !bucket) {
    throw new Error("neon_storage_not_configured");
  }

  const client = new AwsClient({ accessKeyId, secretAccessKey, service: "s3", region });
  const objectUrl = (key) => {
    const encodedKey = String(key).split("/").map(encodeURIComponent).join("/");
    return endpoint + "/" + encodeURIComponent(bucket) + "/" + encodedKey;
  };

  async function request(method, key, body, headers = {}) {
    const response = await client.fetch(objectUrl(key), { method, body, headers });
    if (!response.ok) {
      const detail = (await response.text().catch(() => "")).slice(0, 500);
      const error = new Error("neon_storage_http_" + response.status + (detail ? ": " + detail : ""));
      error.status = response.status;
      throw error;
    }
    return response;
  }

  return {
    bucket,
    putObject: (key, body, contentType, cacheControl = "no-store") =>
      request("PUT", key, body, { "Content-Type": contentType, "Cache-Control": cacheControl }),
    getObject: (key) => request("GET", key),
    deleteObject: (key) => request("DELETE", key),
  };
}
