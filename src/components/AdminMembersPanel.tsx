import { createPortal } from "react-dom";
import { Loader2, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { deleteErrorMessage, deleteMemberAccount } from "@/lib/adminDeleteUser";

type Member = { id: string; name: string | null; email: string | null; membership: string };
const choices = [
  { value: "visitante", label: "Visitante" },
  { value: "familia", label: "Família" },
  { value: "amigos", label: "Amigos" },
  { value: "vip", label: "VIP" },
];

export default function AdminMembersPanel() {
  const [visits, setVisits] = useState<{user_id:string|null;page:string;visited_at:string}[]>([]);
  const [visitsError, setVisitsError] = useState("");
  const [visitsReady, setVisitsReady] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [filter, setFilter] = useState("all");
  const [refreshKey, setRefreshKey] = useState(0);
  useEffect(() => {
    let cancelled = false, busy = false;
    const refresh = async () => {
      if (busy) return;
      busy = true;
      try {
        const {data: admin, error: authError} = await supabase.auth.getUser();
        if (authError || !admin.user) throw new Error("Sessão administrativa necessária.");
        const {data: allowed, error: roleError} = await supabase.rpc("is_admin", {_uid:admin.user.id});
        if (roleError || !allowed) throw new Error("Acesso restrito.");
        const since = new Date(Date.now()-30*86400000).toISOString();
        const {data, error} = await supabase.from("page_analytics").select("user_id,page,visited_at").not("user_id","is",null).gte("visited_at",since).order("visited_at",{ascending:false}).limit(1000);
        if(error) throw error;
        if(!cancelled){setVisits(data ?? []);setVisitsReady(true);setVisitsError("");setNow(Date.now());}
      } catch {if(!cancelled){setVisits([]);setVisitsReady(false);setVisitsError("Não foi possível consultar os registros de navegação.");}}
      finally {busy=false;}
    };
    void refresh();
    const timer=window.setInterval(()=>{setNow(Date.now());void refresh();},60000);
    return ()=>{cancelled=true;clearInterval(timer);};
  }, [refreshKey]);
  const byUser = new Map<string, typeof visits>();
  for(const v of visits){if(v.user_id){const rows=byUser.get(v.user_id) ?? [];rows.push(v);byUser.set(v.user_id,rows);}}
  const recent = (id:string) => {const last=byUser.get(id)?.[0];return !!last && now-Date.parse(last.visited_at)>=0 && now-Date.parse(last.visited_at)<=300000;};
  const [members, setMembers] = useState<Member[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [membersReady, setMembersReady] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [pendingDelete,setPendingDelete] = useState<Member|null>(null);
  const [deleteFailure,setDeleteFailure] = useState("");
  const load = async () => {
    setLoading(true);
    try {
      const { data, error: err } = await (supabase as any).rpc("admin_list_members");
      if (err) throw err;
      setMembers((data || []) as Member[]);
      setMembersReady(true);
      setError("");
    } catch (err) {
      setMembers([]);
      setMembersReady(false);
      setError("Não foi possível consultar os usuários: " + (err instanceof Error ? err.message : String((err as {message?:string})?.message || "Verifique a sessão administrativa.")));
    } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);
  const change = async (member: Member, membership: string) => {
    if (!window.confirm(`Alterar o status de ${member.name || member.email || "usuário"} para ${choices.find(c => c.value === membership)?.label}?`)) return;
    setSaving(member.id);
    setNotice("");
    try {
    const { error: err } = await (supabase as any).rpc("admin_set_membership", { target_user: member.id, new_membership: membership });
    if (err) setError(err.message);
    else {
      setMembers(current => current.map(m => m.id === member.id ? { ...m, membership } : m));
      setError("");
      setNotice("Status atualizado com sucesso.");
    }
    } catch { setError("Não foi possível confirmar a alteração do status."); }
    finally { setSaving(null); }
  };
  const remove = async (member: Member) => {
    if (deleting !== null || member.email?.toLowerCase()==="marcelloborbas@gmail.com") return;
    setDeleteFailure("");
    setDeleting(member.id); setNotice(""); setError("");
    try {
      await deleteMemberAccount(member.id);
      setMembers(old => old.filter(m => m.id !== member.id));
      setPendingDelete(null);
      setNotice("Usuário excluído com sucesso.");
      setRefreshKey(k => k + 1);
    } catch (err) {
      const message = await deleteErrorMessage(err);
      setDeleteFailure(message); setError(message);
    } finally {
      setDeleting(null);
    }
  };
  const filtered = members.filter(m => (filter === "all" || (filter === "recent" ? recent(m.id) : byUser.has(m.id))) && `${m.name || ""} ${m.email || ""}`.toLocaleLowerCase("pt-BR").includes(query.toLocaleLowerCase("pt-BR")));
  return (
    <section className="mb-6 rounded-2xl border border-amber-300 bg-white/95 p-4 text-amber-950 shadow-md sm:p-6">
      <h2 className="mb-2 text-xl font-bold">Usuários e níveis de acesso</h2>
      <p className="mb-4 text-sm">Defina o status de cada pessoa: Visitante, Família, Amigos ou VIP. O acesso de administrador é gerenciado separadamente e não pode ser atribuído aqui.</p>
      <p className="text-xs mb-2">Atividade recente: acesso registrado nos últimos 5 minutos, não presença online confirmada. Histórico: até 1.000 registros dos últimos 30 dias.</p>
      {visitsError && <p role="alert" className="text-red-700 text-sm mb-2">{visitsError}</p>}
      <div className="grid grid-cols-3 gap-2 mb-3">
        {[[ "all","Cadastrados",members.length],["recent","Atividade recente",members.filter(m=>recent(m.id)).length],["visited","Com acessos",members.filter(m=>byUser.has(m.id)).length]].map(([key,label,count])=><button key={key} type="button" aria-pressed={filter===key} onClick={()=>setFilter(String(key))} className="rounded-xl border border-amber-300 p-2 text-xs font-bold"><span className="block text-lg">{membersReady && !loading && (key==="all" || visitsReady) ? count : "—"}</span>{label}</button>)}
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar por nome ou e-mail" aria-label="Buscar usuários" className="min-w-0 flex-1 rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm text-slate-900" />
        <button disabled={loading || saving !== null || deleting !== null} onClick={() => { setRefreshKey(k=>k+1); void load(); }} className="rounded-lg bg-amber-700 px-3 py-2 text-sm font-bold text-white disabled:opacity-50">Atualizar</button>
      </div>
      {error && <p role="alert" className="mb-3 text-sm font-semibold text-red-700">{error}</p>}
      {notice && <p role="status" className="mb-3 text-sm font-semibold text-green-700">{notice}</p>}
      {loading ? <p>Carregando usuários...</p> : !membersReady ? <p className="text-sm">Consulta indisponível. Nenhuma conclusão sobre os cadastros pode ser feita.</p> : filter !== "all" && !visitsReady ? <p className="text-sm">Histórico indisponível.</p> : filtered.length === 0 ? <p className="text-sm">Nenhum usuário encontrado.</p> : (
        <div className="space-y-2">
          {filtered.map(member => (
            <div key={member.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
              <div className="min-w-0 flex-1">
                <p className="font-bold">{member.name || "Sem nome"}</p>
                <p className="break-all text-xs text-amber-900">{member.email || "E-mail não informado"}</p>
                {visitsReady && <p className="text-xs mt-1 font-semibold">{recent(member.id) ? "🟢 Atividade recente" : byUser.has(member.id) ? "Último acesso: "+new Date(byUser.get(member.id)![0].visited_at).toLocaleString("pt-BR") : "Sem acesso no histórico consultado"}</p>}
                {visitsReady && byUser.has(member.id) && <details className="mt-2 text-xs"><summary className="cursor-pointer font-bold">Páginas visitadas</summary><p className="mt-1">Último registro: {new Date(byUser.get(member.id)![0].visited_at).toLocaleString("pt-BR")}</p>{Array.from(new Set(byUser.get(member.id)!.filter(v=>!v.page.startsWith("Evento:")).map(v=>v.page))).map(page=><p key={page} className="break-all">{page} · {byUser.get(member.id)!.filter(v=>v.page===page).length} acesso(s)</p>)}</details>}
              </div>
              <select aria-label={`Status de ${member.name || member.email}`} value={member.membership} disabled={saving !== null || deleting !== null} onChange={e => void change(member, e.target.value)} className="rounded-lg border border-amber-400 bg-white px-2 py-2 text-sm font-bold text-amber-950">
                {choices.map(choice => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
              </select>
              {member.email?.toLowerCase()!=="marcelloborbas@gmail.com" && <button type="button" disabled={saving!==null || deleting!==null} onClick={(e)=>{e.stopPropagation();setDeleteFailure("");setPendingDelete(member);}} title={deleting===member.id ? "Excluindo usuário" : "Excluir usuário"} aria-label={`${deleting===member.id ? "Excluindo" : "Excluir"} ${member.name||member.email||"usuário"}`} aria-busy={deleting===member.id} className="rounded-lg bg-red-600 p-3 text-white disabled:opacity-50">{deleting===member.id ? <Loader2 size={20} className="animate-spin" aria-hidden="true"/> : <Trash2 size={20}/>}</button>}
            </div>
          ))}
        </div>
      )}
      {pendingDelete && createPortal(<div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4" onClick={()=>{if(!deleting)setPendingDelete(null);}}><div role="alertdialog" aria-modal="true" aria-labelledby="delete-member-title" className="w-full max-w-sm rounded-2xl bg-white p-5 text-slate-900 shadow-xl" onClick={e=>e.stopPropagation()}><h3 id="delete-member-title" className="text-lg font-bold text-red-700">Excluir usuário?</h3><p className="mt-3 font-bold">{pendingDelete.name || "Usuário"}</p><p className="break-all text-sm">{pendingDelete.email}</p><p className="my-4 text-sm">A conta será excluída definitivamente. Esta ação não pode ser desfeita.</p>{deleteFailure && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm font-bold text-red-800">{deleteFailure}</p>}{deleting && <p role="status" className="mb-3 text-sm font-bold">Excluindo usuário, aguarde...</p>}<div className="flex gap-3"><button disabled={!!deleting} type="button" autoFocus className="flex-1 rounded-lg border p-3 font-bold" onClick={()=>setPendingDelete(null)}>Cancelar</button><button disabled={!!deleting} type="button" className="flex-1 rounded-lg bg-red-700 p-3 font-bold text-white disabled:opacity-50" onClick={()=>void remove(pendingDelete)}>{deleting ? "Excluindo..." : "Excluir definitivamente"}</button></div></div></div>,document.body)}
    </section>
  );
}
