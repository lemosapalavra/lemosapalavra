import publicMedia from "./media-manifest.generated.mjs";
import { PREVIEW, copyPublicMedia } from "./public-media-copy.mjs";
const knownMedia = new Map(publicMedia.map(item => [item.url, item]));
const prefix = "/__l5e/assets-v1/";

function metadata(object) {
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("ETag", object.httpEtag);
  headers.set("Last-Modified", object.uploaded.toUTCString());
  headers.set("Accept-Ranges", "bytes");
  headers.set("X-Content-Type-Options", "nosniff");
  if (!headers.has("Cache-Control")) headers.set("Cache-Control", "public, max-age=3600");
  return headers;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/migration/health") {
      if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
      // Verifica o binding sem listar ou expor os objetos privados da conta.
      try {
        if (!env.MEDIA) throw new Error("missing binding");
        await env.MEDIA.head("__l5e/assets-v1/__migration_health_check__");
        return Response.json({ worker: "ready", r2: "connected", migration: "public-media-copy-v2" }, { headers: { "Cache-Control": "no-store" } });
      } catch {
        return Response.json({ worker: "ready", r2: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
      }
    }
    if (!url.pathname.startsWith(prefix)) return env.ASSETS.fetch(request);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Método não permitido", { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    // Não redireciona para a Lovable nem devolve HTML no lugar de um vídeo.
    if (!env.MEDIA) return new Response("Mídia aguardando migração", { status: 503, headers: { "Cache-Control": "no-store" } });
    // Chaves armazenadas com o caminho URL (sem barra inicial), sem decodificar.
    // Somente o prefixo de mídias públicas do inventário; nunca image/ ou video/ privados.
    const key = url.pathname.slice(1);
    let head = await env.MEDIA.head(key);
    // Only a GET for a public, inventoried object on the temporary preview can fill the cache.
    // No private object routes, uploads, or arbitrary URLs are accepted.
    if (!head && request.method === "GET" && url.hostname === PREVIEW &&
        url.searchParams.get("__lemos_migrate") === "1" && request.headers.get("Range") === "bytes=0-0") {
      const item = knownMedia.get(url.pathname);
      if (item) {
        try { head = await copyPublicMedia(env.MEDIA, item); }
        catch (error) {
          console.error("Public media copy failed", item.key, error instanceof Error ? error.message : "unknown error");
          const diagnostic = error instanceof Error ? error.message : "unknown error";
          const safe = /^(Source does not match inventory: status=\d{3} type=[A-Za-z0-9+./_-]+ length=(?:\d+|missing)|Source request failed|Invalid public media descriptor|Object not verified)$/.test(diagnostic) ? diagnostic : "R2 stream/write error";
          return new Response(safe, { status: 502, headers: { "Cache-Control": "no-store" } });
        }
      }
    }
    if (!head) return new Response("Mídia não encontrada", { status: 404, headers: { "Cache-Control": "no-store" } });
    const headers = metadata(head);
    const ifNoneMatch = request.headers.get("If-None-Match");
    if (ifNoneMatch && (ifNoneMatch.trim() === "*" || ifNoneMatch.split(",").some(value => (value.trim().startsWith("W/") ? value.trim().slice(2) : value.trim()) === head.httpEtag))) {
      return new Response(null, { status: 304, headers });
    }
    if (request.method === "HEAD") {
      headers.set("Content-Length", String(head.size));
      return new Response(null, { headers });
    }
    const ifRange = request.headers.get("If-Range");
    const rangeHeader = (!ifRange || ifRange === head.httpEtag) ? request.headers.get("Range") : null;
    let offset, length;
    if (rangeHeader) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
      const bad = () => {
        headers.set("Content-Range", `bytes */${head.size}`);
        return new Response(null, { status: 416, headers });
      };
      if (!match || (!match[1] && !match[2]) || !head.size) return bad();
      if (match[1]) {
        offset = Number(match[1]);
        const end = match[2] ? Number(match[2]) : head.size - 1;
        if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(end) || offset >= head.size || end < offset) return bad();
        length = Math.min(end, head.size - 1) - offset + 1;
      } else {
        const suffix = Number(match[2]);
        if (!Number.isSafeInteger(suffix) || suffix <= 0) return bad();
        length = Math.min(suffix, head.size);
        offset = head.size - length;
      }
    }
    const object = await env.MEDIA.get(key, rangeHeader ? { range: { offset, length } } : undefined);
    if (!object) return new Response("Mídia não encontrada", { status: 404, headers: { "Cache-Control": "no-store" } });
    const responseHeaders = metadata(object);
    if (rangeHeader) {
      responseHeaders.set("Content-Range", `bytes ${offset}-${offset + length - 1}/${object.size}`);
      responseHeaders.set("Content-Length", String(length));
      return new Response(object.body, { status: 206, headers: responseHeaders });
    }
    responseHeaders.set("Content-Length", String(object.size));
    return new Response(object.body, { headers: responseHeaders });
  },
};
