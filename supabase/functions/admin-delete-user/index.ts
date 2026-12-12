import { createClient } from "npm:@supabase/supabase-js@2.49.4";
const headers={"Access-Control-Allow-Origin":"https://lemosapalavra.live","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
const reply=(status:number,body:object)=>new Response(JSON.stringify(body),{status,headers});
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{headers});
 if(req.method!=="POST")return reply(405,{error:"Método inválido"});
 try{
 const url=Deno.env.get("SUPABASE_URL")!, key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
 const token=req.headers.get("Authorization")?.replace(/^Bearer /i,"");
 if(!token)return reply(401,{error:"Sessão necessária"});
 const admin=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:{user},error}=await admin.auth.getUser(token);
 if(error||!user||user.email?.toLowerCase()!=="marcelloborbas@gmail.com")return reply(403,{error:"Acesso restrito"});
 const {data:allowed,error:roleError}=await admin.rpc("is_admin",{_uid:user.id});
 if(roleError||!allowed)return reply(403,{error:"Acesso restrito"});
 const {target_user}=await req.json();
 if(typeof target_user!=="string"||! /^[0-9a-f-]{36}$/i.test(target_user)||target_user===user.id)return reply(400,{error:"Conta protegida ou inválida"});
 const {data:target,error:lookup}=await admin.auth.admin.getUserById(target_user);
 if(lookup||!target.user)return reply(404,{error:"Usuário não encontrado"});
 const {data:protectedRole,error:check}=await admin.rpc("is_admin",{_uid:target_user});
 if(check||protectedRole||target.user.email?.toLowerCase()==="marcelloborbas@gmail.com")return reply(403,{error:"Conta protegida"});
 const {error:del}=await admin.auth.admin.deleteUser(target_user);
 if(del)return reply(409,{error:"Não foi possível excluir a conta. Verifique os registros vinculados."});
 return reply(200,{ok:true});
 }catch{return reply(500,{error:"Não foi possível concluir a exclusão"});}
});