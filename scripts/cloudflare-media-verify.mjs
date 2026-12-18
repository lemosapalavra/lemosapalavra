// Execute após publicar o Worker e concluir a cópia; não usa chaves secretas.
import { readFile } from "node:fs/promises";
const m=JSON.parse(await readFile(process.argv[2],"utf8"));
const origin="https://lemosapalavra.marcelloborbas.workers.dev";
let next=0, ok=0, failed=0;
const run=async()=>{
  for (;;) {
    const i=next++;
    if(i>=m.media.length) break;
    const x=m.media[i];
    try {
      if(!x.url.startsWith("/__l5e/assets-v1/")) throw Error("URL inválida");
      const r=await fetch(origin+x.url,{method:"HEAD",redirect:"error",signal:AbortSignal.timeout(30000)});
      if(!r.ok || +r.headers.get("content-length")!==x.size ||
        r.headers.get("content-type")?.split(";")[0]!==x.contentType) throw Error("HTTP "+r.status+" ou metadados divergentes");
      ok++;
    } catch(e) { failed++; console.error(x.key,e.message); }
  }
};
await Promise.all(Array.from({length:4},run));
console.log({ok,failed,total:m.objects});
if(failed||ok!==m.objects) process.exitCode=1;
