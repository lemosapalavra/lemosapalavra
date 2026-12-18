// Migração de mídia pública, sem credenciais no código. Não acessa image/ ou video/ privados.
import { readFile, mkdtemp, rm, stat } from "node:fs/promises";
import { createWriteStream, createReadStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const manifest = JSON.parse(await readFile(process.argv[2], "utf8"));
const mode = process.argv[3];
const origin = "https://lemosapalavra.live";
const bucket = "lemos-play-videos";
const endpoint = process.env.R2_ENDPOINT;
if (!["--probe","--copy"].includes(mode)) throw Error("Modo inválido");
if (!Array.isArray(manifest.media) || manifest.media.length !== manifest.objects) throw Error("Inventário inválido");
if (mode === "--copy" && (!/^https:\/\/[a-f0-9]{32}(?:\.(?:eu|us|fedramp))?\.r2\.cloudflarestorage\.com\/?$/.test(endpoint || "") ||
    !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY)) throw Error("Configure os três segredos temporários do R2");
const unique = new Set();
for (const x of manifest.media) {
  if (typeof x.url !== "string" || !x.url.startsWith("/__l5e/assets-v1/") || x.key !== x.url.slice(1) ||
      new URL(x.url, origin).origin !== origin || new URL(x.url, origin).pathname !== x.url ||
      !Number.isSafeInteger(x.size) || x.size <= 0 || x.size > 5*1024**3 ||
      !/^(image|video|audio)\/[a-z0-9.+-]+$|^application\/pdf$/i.test(x.contentType) || unique.has(x.key)) throw Error("Descritor de mídia inválido");
  unique.add(x.key);
}
const cli = promisify(execFile);
async function aws(command, args) {
  try {
    const r = await cli("aws", ["--no-cli-pager","--region","auto","--endpoint-url",endpoint,"s3api",command,"--bucket",bucket,...args], {
      env: {...process.env,AWS_REQUEST_CHECKSUM_CALCULATION:"when_required",AWS_RESPONSE_CHECKSUM_VALIDATION:"when_required"},
      timeout: 300000, maxBuffer: 1024*1024
    });
    return JSON.parse(r.stdout || "{}");
  } catch (err) {
    // Não imprimir argumentos, ambiente, ou a saída integral do cliente.
    const code = String(err.stderr || "").match(/\(([^()]{1,50})\) when calling/)?.[1];
    throw Error("R2 "+command+": "+(code || "falha do cliente"));
  }
}
async function head(x) {
  try { return await aws("head-object",["--key",x.key]); }
  catch(e) { if (/\b(404|NotFound|NoSuchKey)\b/.test(e.message)) return null; throw e; }
}
function matches(meta,x) {
  return meta && meta.ContentLength===x.size && meta.ContentType?.split(";")[0].toLowerCase()===x.contentType.toLowerCase();
}
async function downloadOnce(x,path) {
  const r = await fetch(origin+x.url,{method:"GET",redirect:"error",headers:{"Accept-Encoding":"identity","Cache-Control":"no-cache"},signal:AbortSignal.timeout(180000)});
  const type = r.headers.get("Content-Type")?.split(";")[0].toLowerCase();
  const size = r.headers.get("Content-Length");
  if(r.status!==200 || !r.body || (type!==x.contentType.toLowerCase() && type!=="application/octet-stream") || (size!==null && Number(size)!==x.size)) {
    await r.body?.cancel(); throw Error("Origem divergente: HTTP "+r.status);
  }
  await pipeline(Readable.fromWeb(r.body),createWriteStream(path));
  if((await stat(path)).size!==x.size) throw Error("Tamanho baixado incorreto");
  const hash=createHash("md5"); for await(const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest("base64");
}
async function download(x,path) {
  for(let attempt=1;attempt<=3;attempt++) {
    try { return await downloadOnce(x,path); }
    catch(e) {
      if(attempt===3 || !(/HTTP (?:429|500|502|503|504)\b/.test(e.message) || /fetch failed|timeout|aborted/i.test(e.message))) throw e;
      console.log("Nova tentativa de download ("+attempt+"/3): "+x.key);
      await new Promise(r=>setTimeout(r,attempt*5000));
    }
  }
}
const media = mode === "--probe" ? [...new Set(manifest.media.map(x=>x.contentType))].map(t=>manifest.media.filter(x=>x.contentType===t).sort((a,b)=>a.size-b.size)[0]) : manifest.media;
let next=0, ok=0, failed=0, imported=0, existing=0;
const dir=await mkdtemp(join(tmpdir(),"lemos-r2-"));
async function run(limit=Infinity) {
  for(let count=0;count<limit;count++) {
    const index=next++; if(index>=media.length) return;
    const x=media[index], path=join(dir,"asset-"+index);
    try {
      if(mode==="--copy") {
        const current=await head(x);
        if(current) {
          if(!matches(current,x)) throw Error("Objeto existente divergente; não foi sobrescrito");
          existing++; ok++; continue;
        }
      }
      const md5=await download(x,path);
      if(mode==="--copy") {
        try {
          await aws("put-object",["--key",x.key,"--body",path,"--content-type",x.contentType,"--content-md5",md5,"--if-none-match","*"]);
        } catch (e) {
          if(!/\b(412|PreconditionFailed)\b/.test(e.message)) throw e;
        }
        if(!matches(await head(x),x)) throw Error("Objeto não confirmado no R2");
        imported++;
      }
      ok++;
      if(mode==="--probe" || ok%25===0) console.log({ok,imported,existing,failed,total:media.length});
    } catch (e) {
      failed++; console.error("Falha: "+x.key+" — "+e.message);
    } finally { await rm(path,{force:true}); }
  }
}
try {
  if(mode==="--copy") {
    await run(1);
    if(failed) throw Error("Primeiro objeto não confirmou a credencial ou a cópia; execução interrompida antes do restante");
    console.log("Primeiro objeto confirmado; iniciando a transferência restante.");
  }
  await Promise.all(Array.from({length:3},()=>run()));
}
finally { await rm(dir,{recursive:true,force:true}); }
console.log({mode,ok,imported,existing,failed,total:media.length,maxBytes:Math.max(...manifest.media.map(x=>x.size))});
if(failed || ok!==media.length) process.exitCode=1;
