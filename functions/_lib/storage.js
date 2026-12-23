import { S3Client } from "@aws-sdk/client-s3";

export function storageClient(env) {
  const endpoint = String(env.NEON_STORAGE_ENDPOINT || "").trim();
  const region = String(env.NEON_STORAGE_REGION || "").trim();
  const accessKeyId = String(env.NEON_STORAGE_ACCESS_KEY_ID || "").trim();
  const secretAccessKey = String(env.NEON_STORAGE_SECRET_ACCESS_KEY || "").trim();

  if (!endpoint || !region || !accessKeyId || !secretAccessKey || !env.NEON_STORAGE_BUCKET) {
    throw new Error("neon_storage_not_configured");
  }

  return {
    client: new S3Client({
      endpoint,
      region,
      forcePathStyle: true,
      // Neon documents this setting to avoid checksum headers that can
      // make S3-compatible uploads fail with real request bodies.
      requestChecksumCalculation: "WHEN_REQUIRED",
      credentials: { accessKeyId, secretAccessKey },
    }),
    bucket: String(env.NEON_STORAGE_BUCKET),
  };
}
