// A one-time public cache warm-up without any API token or private bucket access.
import { readFile } from "node:fs/promises";
const m=JSON.parse(await readFile(process.argv[2],"utf8"));
const origin="https://lemosapalavra.marcelloborbas.workers.dev";
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const deadline=Date.now()+300000;
let available=false;
while(Date.now()<deadline){
  try {
    const response=await fetch(origin+"/api/migration/health",{redirect:"error",signal:AbortSignal.timeout(10000)});
    const json=await response.json();
    if(response.ok&&json.r2==="connected"&&json.migration==="public-media-copy-v2"){available=true;break;}
  } catch {}
  await sleep(5000);
}
if(!available)throw Error("A nova versão do Worker não está disponível");
function matches(r,x){return r.ok && Number(r.headers.get("content-length"))===x.size && r.headers.get("content-type")?.split(";")[0].toLowerCase()===x.contentType.toLowerCase();}
let next=0,ok=0,failed=0;
async function warm(x){
  if(!x.url.startsWith("/__l5e/assets-v1/") || new URL(x.url,origin).origin!==origin) throw Error("URL inválida");
  const url=origin+x.url;
  const head=()=>fetch(url,{method:"HEAD",redirect:"error",signal:AbortSignal.timeout(30000)});
  if(matches(await head(),x))return;
  const response=await fetch(url+"?__lemos_migrate=1",{headers:{Range:"bytes=0-0"},redirect:"error",signal:AbortSignal.timeout(135000)});
  if(response.status!==206 || response.headers.get("content-range")!=="bytes 0-0/"+x.size){const reason = response.status === 502 ? (await response.text()).slice(0,180) : ""; await response.body?.cancel().catch(()=>{});throw Error("Cópia HTTP "+response.status+" "+reason);}
  await response.arrayBuffer();
  if(!matches(await head(),x))throw Error("Objeto não confirmado");
}
async function run(){
  for(;;){
    const i=next++;
    if(i>=m.media.length)break;
    const x=m.media[i];
    let error;
    for(let attempt=0;attempt<2;attempt++){
      try {await warm(x);error=null;break;}
      catch(e){error=e;if(!attempt)await sleep(2000);}
    }
    if(error){failed++;console.error("Falha:",x.key,error.message);}
    else {ok++;if(ok%10===0||ok===m.objects)console.log("Confirmados no R2:",ok,"/",m.objects);}
  }
}
await Promise.all(Array.from({length:4},run));
console.log({ok,failed,total:m.objects});
if(failed||ok!==m.objects)process.exitCode=1;
