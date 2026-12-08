# Integração segura de experiência

## Estado atual
A função award-quiz-points autentica o usuário, verifica cinco respostas no servidor e chama award_verified_activity_points com quiz-biblico, quiz-v1 e 50 pontos. Preservar essa identidade para não repetir créditos existentes.

## Próxima integração
- Inventariar atividades e respectivos identificadores estáveis. Não aceitar pontuação, identidade ou conclusão declarada pelo cliente como prova.
- Para questionários, validar respostas no servidor com catálogo versionado; para jogos, definir evidência verificável e regras específicas antes de conceder XP.
- Vídeos e leitura: eventos do navegador não provam conclusão; manter moedas locais e não conceder XP confirmado até definir política de verificação.
- Manter o RPC existente restrito ao serviço autorizado; conferir permissões, RLS e unicidade de eventos no ambiente Lemos antes de qualquer implantação.
- Não converter moedas, recalcular saldos antigos, excluir eventos ou substituir conquistas.
- Definir valores de XP por atividade com aprovação do responsável, sem alterar os 50 pontos do quiz existente.
- Validar em ambiente isolado: usuário não autenticado, respostas incorretas, repetição, concorrência, isolamento entre usuários, falha de transação e atualização do nível.
- Após confirmação do ambiente correto e backup, publicar apenas mudanças aditivas e verificar saldos e contagens antes/depois.
- Arquivos de prêmio em public são públicos mesmo com bloqueio visual; para acesso restrito, planejar armazenamento privado e autorização no servidor.

Nenhuma migração ou implantação de banco é executada por este documento.
