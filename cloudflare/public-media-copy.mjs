// Temporary, bounded cache fill for the existing publicly hosted Lemos assets.
// No caller can choose a source host, R2 key, payload, or method.
export const PREVIEW = "lemosapalavra.marcelloborbas.workers.dev";
const SOURCE = "https://lemosapalavra.live";
const PREFIX = "/__l5e/assets-v1/";
export function mediaTypeMatches(expected, actual) {
  actual = actual?.split(";")[0].toLowerCase();
  expected = expected.toLowerCase();
  return actual === expected || actual === "application/octet-stream";
}
export async function copyPublicMedia(bucket, item, sourceFetch = fetch, makeStream = n => new FixedLengthStream(n)) {
  if (!item || typeof item.url !== "string" || !item.url.startsWith(PREFIX)
    || item.key !== item.url.slice(1) || !Number.isSafeInteger(item.size) || item.size <= 0
    || !/^(image\/(png|jpeg|webp|gif|avif|bmp|x-icon)|video\/(mp4|webm|quicktime)|audio\/(mpeg|mp4|wav|ogg|x-wav|aac|webm)|application\/pdf)$/i.test(item.contentType)) {
    throw new Error("Invalid public media descriptor");
  }
  const source = new URL(item.url, SOURCE);
  if (source.origin !== SOURCE || source.pathname !== item.url || source.search || source.hash) throw new Error("Invalid media URL");
  let response;
  try { response = await sourceFetch(source.toString(), { method: "GET", redirect: "error",
    headers: { "Accept-Encoding": "identity" }, signal: AbortSignal.timeout(120000) }); } catch { throw new Error("Source request failed"); }
  if (response.status !== 200 || !response.body ||
      !mediaTypeMatches(item.contentType, response.headers.get("Content-Type")) ||
      (response.headers.has("Content-Length") && Number(response.headers.get("Content-Length")) !== item.size)) {
    await response.body?.cancel();
    throw new Error("Source does not match inventory: status=" + response.status + " type=" + (response.headers.get("Content-Type")?.split(";")[0] || "missing") + " length=" + (response.headers.get("Content-Length") || "missing"));
  }
  // Native FixedLengthStream rejects incomplete/oversized responses and avoids buffering videos.
  const stream = makeStream(item.size);
  const [, written] = await Promise.all([
    response.body.pipeTo(stream.writable),
    bucket.put(item.key, stream.readable, { httpMetadata: { contentType: item.contentType, cacheControl: "public, max-age=3600" },
      onlyIf: { etagDoesNotMatch: "*" } })
  ]);
  const result = written ?? await bucket.head(item.key);
  if (!result || result.size !== item.size) throw new Error("Object not verified");
  return result;
}
