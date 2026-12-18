# Migração Lemos a Palavra — ambiente isolado

Esta branch não altera o domínio oficial nem os dados da Lovable.

## Cloudflare Workers Builds
- Worker existente: `lemosapalavra`.
- Branch: `migracao-cloudflare`.
- Build: `bun run build --mode cloudflare` (alternativa `npm run build -- --mode cloudflare`).
- Deploy: `npx wrangler deploy`.
- Variáveis de **build**: `VITE_SUPABASE_URL=https://udkxoenyxfkintinfdxp.supabase.co` e `VITE_SUPABASE_PUBLISHABLE_KEY` (chave pública do novo projeto, prefixo sb_publishable_).
- A configuração Wrangler vincula o bucket existente `lemos-play-videos`, com binding `MEDIA`. Não habilite acesso público ao bucket.
- Validar em `https://lemosapalavra.marcelloborbas.workers.dev/api/migration/health`.

## Checklist de publicação (18/12/2026)
- [x] Configurar a branch de produção do Worker `migracao-cloudflare`, os dois comandos de build/deploy e as duas variáveis do Supabase (confirmado no painel).
- [x] Confirmar que o novo commit dispara o build do Worker e que a publicação aparece como Ready.
- [x] Acessar o endpoint de saúde; aguardar `worker: ready` e `r2: connected`.
- [ ] Validar a transferência de mídias, OAuth, funções e dados antes de alterar o domínio oficial.

## Transferência dos arquivos públicos Lovable
O inventário identifica 565 descritores, aproximadamente 2,71 GB. Não inclui os uploads privados do Supabase; esses precisam ser tratados separadamente com autorização e URLs válidas.
O script baixa somente as URLs públicas do site atual, valida tipo e tamanho e envia pelo Wrangler para o prefixo `__l5e/assets-v1/` do R2. Não apague os arquivos originais. 
- A cópia temporária usa o binding R2 já configurado, sem nenhuma credencial adicional. Somente URLs do inventário público, no host de preview e com validação de tamanho e tipo, são aceitas. A rota não importa arquivos privados; desativar a cópia após verificação completa e antes do corte DNS.
- Quando autorizado, um commit na branch contendo `[copiar-midias]` dispara a cópia na Action. Sem esse marcador ela só valida.
- Alternativa local, com Node 22, Wrangler autenticado e acesso ao repositório: `node scripts/cloudflare-media-manifest.mjs > media-manifest.json` e `node scripts/cloudflare-media-transfer.mjs media-manifest.json --copy`.
- Verificar: `node scripts/cloudflare-media-verify.mjs media-manifest.json`.

## Supabase e autenticação
- Configurar provedor Google OAuth no novo projeto e o redirect URI em Google Cloud: `https://udkxoenyxfkintinfdxp.supabase.co/auth/v1/callback`.
- Adicionar às Redirect URLs do Supabase: `https://lemosapalavra.marcelloborbas.workers.dev/auth/callback` e `https://lemosapalavra.live/auth/callback`.
- Conferir usuários, roles, triggers, RLS, RPCs, Edge Functions de atividades/moedas e Admin, SMTP de e-mail e mídia privada previamente restaurada.
- Revalidar todo o conteúdo do navegador antes do corte. Não excluir o projeto anterior nem alterar DNS antes de confirmar dados atualizados, login e mídia. Configuração do administrador Lemos Play salva localmente pode precisar de restauração para a nova origem.
