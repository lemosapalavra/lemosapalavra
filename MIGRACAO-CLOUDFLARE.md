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
- [x] Login Google validado pelo administrador no endereço de teste.
- [x] Transferência e verificação de 565/565 mídias públicas para R2 (GitHub Actions run 50345870110).
- [x] Restaurar quatro Edge Functions com JWT e gatilhos/permissões de cadastro e recompensas no Supabase novo.
- [x] Testar o Quiz Bíblico na versão Cloudflare: cinco respostas corretas, conclusão sem erro e recompensa registrada no banco, sem duplicar XP.
- [ ] Restaurar/validar uploads privados, autenticação por e-mail e atualização dos dados antes de alterar o domínio oficial.

## Transferência dos arquivos públicos Lovable
O inventário identifica 565 descritores, aproximadamente 2,71 GB. Não inclui os uploads privados do Supabase; esses precisam ser tratados separadamente com autorização e URLs válidas.
A tentativa de cópia por fetch no Worker falhou ao acessar a origem. O Worker agora serve somente objetos já existentes; não aceita uploads públicos.
- O novo script `scripts/cloudflare-r2-transfer.mjs` usa o cliente S3 (AWS CLI), restrito ao bucket `lemos-play-videos`, e valida tipo/tamanho e Content-MD5. Não sobrescreve objetos nem acessa os prefixos privados.
- Criar credencial R2 temporária do tipo Object Read & Write com escopo exclusivo neste bucket, e configurar somente em GitHub Actions Secrets: LEMOS_R2_ENDPOINT, LEMOS_R2_ACCESS_KEY_ID e LEMOS_R2_SECRET_ACCESS_KEY. Revogar após a migração e remover os segredos do GitHub.
- Um commit explícito `[diagnosticar-r2]` testa o download de uma amostra sem chaves. `[copiar-r2]` testa a amostra, transfere e confere todos pelo Worker. Sem esses marcadores, só roda a verificação de compilação.
- Não apagar a origem nem alterar DNS antes da confirmação completa.

## Supabase e autenticação
- Configurar provedor Google OAuth no novo projeto e o redirect URI em Google Cloud: `https://udkxoenyxfkintinfdxp.supabase.co/auth/v1/callback`.
- Adicionar às Redirect URLs do Supabase: `https://lemosapalavra.marcelloborbas.workers.dev/auth/callback` e `https://lemosapalavra.live/auth/callback`.
- Conferir usuários, roles, triggers, RLS, RPCs, Edge Functions de atividades/moedas e Admin, SMTP de e-mail e mídia privada previamente restaurada.
- Revalidar todo o conteúdo do navegador antes do corte. Não excluir o projeto anterior nem alterar DNS antes de confirmar dados atualizados, login e mídia. Configuração do administrador Lemos Play salva localmente pode precisar de restauração para a nova origem.


## Validação do backend (18/12/2026)
- Projeto novo: `udkxoenyxfkintinfdxp`. Quatro funções ativas com JWT; `phone-auth` continua desativado funcionalmente (resposta 410). O endpoint administrativo foi publicado com autorização do proprietário, sem excluir nenhuma conta.
- Migração `20261218184308_restore_cloudflare_auth_and_reward_guards` aplicada; a versão no repositório usa CREATE OR REPLACE TRIGGER para permitir reaplicação em instalação que já tenha o gatilho. Teste transacional revertido confirmou criação de perfil sem privilégio administrativo, recompensa e idempotência, e bloqueio de alteração de papel. Os 20 usuários e perfis originais foram preservados.
- O teste real do Quiz registrou a recompensa de moedas que faltava no banco, sem novo XP duplicado. O saldo exibido em navegador ainda usa armazenamento local; não confundir com o registro do servidor.
- Storage privado do novo projeto ainda não contém buckets. Não tornar arquivos privados públicos. Antes do corte, validar a recuperação dos uploads privados e todo conteúdo que depende deles, manter o ambiente de origem e conferir a consistência de dados/estado local no domínio oficial.
