import test from "node:test";
import assert from "node:assert/strict";
import worker from "./worker.mjs";
const base = "https://preview.example";
const path = "/__l5e/assets-v1/abc/video.mp4";
const payload = new Uint8Array([0,1,2,3,4]);
const object = {size: payload.length, httpEtag:'"test"', uploaded: new Date(0),
  writeHttpMetadata(h){ h.set("Content-Type", "video/mp4"); }};
const env = {ASSETS:{fetch:async()=>new Response("SPA")}, MEDIA:{
  head: async key => key===path.slice(1) ? object : null,
  get: async (key, options) => key===path.slice(1) ? {...object, body: options?.range ?
    payload.slice(options.range.offset, options.range.offset+options.range.length) : payload} : null
}};
const req = (pathname, options={}) => worker.fetch(new Request(base+pathname, options),env);
test("SPA, health, dados privados fora da rota de mídia",async()=>{
  assert.equal(await (await req("/auth/callback")).text(),"SPA");
  assert.deepEqual(await (await req("/api/migration/health")).json(),{worker:"ready",r2:"connected",migration:"public-media-copy-v1"});
  assert.equal(await (await req("/image/private.png")).text(),"SPA");
});
test("arquivo completo e HEAD",async()=>{
  const get=await req(path); assert.equal(get.status,200); assert.deepEqual(new Uint8Array(await get.arrayBuffer()),payload);
  const head=await req(path,{method:"HEAD"}); assert.equal(head.headers.get("content-length"),"5");
  assert.equal(await head.text(),"");
});
test("ranges e mídia ausente",async()=>{
  const part=await req(path,{headers:{Range:"bytes=1-3"}}); assert.equal(part.status,206);
  assert.equal(part.headers.get("content-range"),"bytes 1-3/5"); assert.deepEqual([...new Uint8Array(await part.arrayBuffer())],[1,2,3]);
  assert.equal((await req(path,{headers:{Range:"bytes=-2"}})).headers.get("content-range"),"bytes 3-4/5");
  assert.equal((await req(path,{headers:{Range:"bytes=9-"}})).status,416);
  assert.equal((await req("/__l5e/assets-v1/nonexistent")).status,404);
  assert.equal((await req(path,{method:"POST"})).status,405);
});