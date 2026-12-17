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
    if (!url.pathname.startsWith(prefix)) return env.ASSETS.fetch(request);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Método não permitido", { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    // Não redireciona para a Lovable nem devolve HTML no lugar de um vídeo.
    if (!env.MEDIA) return new Response("Mídia aguardando migração", { status: 503, headers: { "Cache-Control": "no-store" } });
    // Chaves armazenadas com o caminho URL (sem barra inicial), sem decodificar.
    const key = url.pathname.slice(1);
    const head = await env.MEDIA.head(key);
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
    const rangeHeaders = !ifRange || ifRange === head.httpEtag ? request.headers : undefined;
    let object;
    try {
      object = await env.MEDIA.get(key, { range: rangeHeaders });
    } catch (error) {
      if (error instanceof Error && error.message.endsWith("(10039)")) {
        headers.set("Content-Range", `bytes */${head.size}`);
        return new Response(null, { status: 416, headers });
      }
      throw error;
    }
    if (!object) return new Response("Mídia não encontrada", { status: 404, headers: { "Cache-Control": "no-store" } });
    const responseHeaders = metadata(object);
    const range = object.range;
    if (rangeHeaders?.has("Range") && range && typeof range.offset === "number" &&
      typeof range.length === "number" && range.length > 0 && range.length < object.size) {
      responseHeaders.set("Content-Range", `bytes ${range.offset}-${range.offset + range.length - 1}/${object.size}`);
      responseHeaders.set("Content-Length", String(range.length));
      return new Response(object.body, { status: 206, headers: responseHeaders });
    }
    responseHeaders.set("Content-Length", String(object.size));
    return new Response(object.body, { headers: responseHeaders });
  },
};
