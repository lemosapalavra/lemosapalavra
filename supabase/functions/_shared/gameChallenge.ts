import {verifyGame,type RewardGame} from "./gameExperience.ts";
type Challenge={user:string;game:RewardGame;board:number[];expires:number;nonce:string};
const enc=new TextEncoder();
const hex=(a:ArrayBuffer)=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,"0")).join("");
async function key(secret:string){return crypto.subtle.importKey("raw",enc.encode("lemos-game-v1:"+secret),{name:"HMAC",hash:"SHA-256"},false,["sign","verify"]);}
export async function issueChallenge(user:string,game:RewardGame,secret:string){
 const board=Array.from({length:game==="memory"?12:9},(_,i)=>game==="memory"?i%6:i);
 for(let i=board.length-1;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[board[i],board[j]]=[board[j],board[i]];}
 if(game==="jigsaw"&&board.every((x,i)=>x===i))[board[0],board[1]]=[board[1],board[0]];
 const challenge:Challenge={user,game,board,expires:Date.now()+3600000,nonce:crypto.randomUUID()};
 const payload=JSON.stringify(challenge);
 return {board,payload,signature:hex(await crypto.subtle.sign("HMAC",await key(secret),enc.encode(payload)))};
}
export async function verifyChallenge(user:string,payload:unknown,signature:unknown,moves:unknown,secret:string){
 if(typeof payload!=="string"||payload.length>2048||typeof signature!=="string"||!/^[a-f0-9]{64}$/.test(signature))return null;
 const bytes=Uint8Array.from(signature.match(/../g)!,x=>parseInt(x,16));
 if(!await crypto.subtle.verify("HMAC",await key(secret),bytes,enc.encode(payload)))return null;
 const c=JSON.parse(payload) as Challenge;
 if(c.user!==user||!Number.isFinite(c.expires)||c.expires<Date.now()||!["memory","jigsaw"].includes(c.game)||!verifyGame(c.game,c.board,moves))return null;
 return {activityKey:"aprenda:"+c.game,completionKey:"v1",points:20};
}
