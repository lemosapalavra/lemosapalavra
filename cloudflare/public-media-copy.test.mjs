import test from "node:test";
import assert from "node:assert/strict";
import { copyPublicMedia } from "./public-media-copy.mjs";
const item = {url:"/__l5e/assets-v1/id/example.mp4",key:"__l5e/assets-v1/id/example.mp4",contentType:"video/mp4",size:3};
const body = new Uint8Array([1,2,3]);
test("copies verified public object without credentials", async ()=>{
 let bytes, config;
 const bucket={put:async(key,stream,opts)=>{assert.equal(key,item.key);config=opts; bytes=await new Response(stream).arrayBuffer();return {size:bytes.byteLength}}};
 const source=async(url,opts)=>{assert.equal(url,"https://lemosapalavra.live"+item.url);assert.equal(opts.redirect,"error");return new Response(body,{headers:{"Content-Type":"video/mp4","Content-Length":"3"}})};
 assert.equal((await copyPublicMedia(bucket,item,source,()=>new TransformStream())).size,3);
 assert.deepEqual([...new Uint8Array(bytes)],[1,2,3]);assert.equal(config.onlyIf.etagDoesNotMatch,"*");
});
test("blocks private keys, incorrect type and successful HTML responses",async()=>{
 const noAccess=()=>{throw new Error("unexpected access")};
 await assert.rejects(copyPublicMedia({}, {...item,key:"video/private.mp4"},noAccess),/Invalid public media descriptor/);
 await assert.rejects(copyPublicMedia({},item,async()=>new Response("bad",{headers:{"Content-Type":"text/html"}})),/Source does not match inventory/);
 await assert.rejects(copyPublicMedia({},item,async()=>new Response(body,{headers:{"Content-Type":"video/mp4","Content-Length":"5"}})),/Source does not match inventory/);
});
