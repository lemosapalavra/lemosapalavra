// Copia somente arquivos públicos descritos pelo inventário da Lemos.
// Nunca use este script para o bucket privado do Supabase.
import { readFile, mkdtemp, rm, stat } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";

const manifestPath = process.argv[2];
const mode = process.argv[3] || "--check";
if (!manifestPath || !["--check", "--copy"].includes(mode)) {
  throw new Error("Uso: node scripts/cloudflare-media-transfer.mjs manifest.json [--check|--copy]");
}
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const origin = "https://lemosapalavra.live";
const bucket = "lemos-a-palavra-media";
const media = manifest.media;
if (!Array.isArray(media) || media.length !== manifest.objects) throw Error("Inventário inválido");
for (const item of media) {
  if (typeof item.url !== "string" || !item.url.startsWith("/__l5e/assets-v1/") ||
      new URL(item.url, origin).origin !== origin || item.key !== item.url.slice(1) ||
      !Number.isSafeInteger(item.size) || item.size < 0 || typeof item.contentType !== "string") {
    throw Error("Metadado inválido");
  }
}
async function request(item, method) {
  const response = await fetch(origin + item.url, { method, redirect: "error", signal: AbortSignal.timeout(120000) });
  if (!response.ok) throw Error("HTTP " + response.status);
  const type = response.headers.get("content-type")?.split(";")[0].toLowerCase();
  if (type !== item.contentType.toLowerCase() && type !== "application/octet-stream") {
    await response.body?.cancel();
    throw Error("Tipo de conteúdo não corresponde ao inventário: " + type);
  }
  const length = response.headers.get("content-length");
  if (length !== null && Number(length) !== item.size) {
    await response.body?.cancel();
    throw Error("Tamanho de origem não corresponde ao inventário");
  }
  return response;
}
function wrangler(args) {
  return new Promise((resolve, reject) => {
    const proc = spawn("wrangler", args, { stdio: "inherit", shell: false });
    proc.on("error", reject);
    proc.on("exit", code => code === 0 ? resolve() : reject(Error("Wrangler terminou com código " + code)));
  });
}
let failures = 0;
let success = 0;
let cursor = 0;
// Baixo paralelismo para não sobrecarregar a publicação atual.
const workers = mode === "--copy" ? 3 : 4;
async function run(directory) {
  for (;;) {
    const index = cursor++;
    if (index >= media.length) break;
    const item = media[index];
    const tmp = join(directory, "asset-" + index);
    try {
      if (mode === "--check") {
        const res = await request(item, "HEAD");
        if (res.headers.get("content-length") === null) throw Error("HEAD sem tamanho verificável");
      } else {
        const response = await request(item, "GET");
        if (!response.body) throw Error("Resposta sem conteúdo");
        await pipeline(Readable.fromWeb(response.body), createWriteStream(tmp));
        if ((await stat(tmp)).size !== item.size) throw Error("Arquivo incompleto");
        await wrangler(["r2", "object", "put", bucket + "/" + item.key,
          "--file", tmp, "--content-type", item.contentType, "--remote"]);
      }
      success++;
    } catch (e) {
      failures++;
      console.error("Falha em " + item.key + ": " + e.message);
    } finally { await rm(tmp, { force: true }); }
  }
}
const directory = await mkdtemp(join(tmpdir(), "lemos-public-media-"));
try { await Promise.all(Array.from({length: workers}, () => run(directory))); }
finally { await rm(directory, { force: true, recursive: true }); }
console.log({mode, checkedOrTransferred: success, failed: failures, total: media.length});
if (failures || success !== media.length) process.exitCode = 1;
