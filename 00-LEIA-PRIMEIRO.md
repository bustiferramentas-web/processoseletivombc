# Processo seletivo: Estágio em Produto, CS e Ops (MBC)

Pacote de continuidade. Cole este arquivo (ou aponte esta pasta) em qualquer Claude para retomar de onde paramos.
Atualizado em 09/12/2026. Responsável: Patrícia (líder de Produto/CS da MBC).

## 1. Como usar esta pasta
| Pasta | O que tem |
|---|---|
| `01-sistema-triagem/` | Código-fonte do app "Triagem · Estágio em Produto, CS e Ops" (sem node_modules) |
| `02-n8n-workflows/` | Código dos 3 workflows do n8n (tokens trocados por `__FF_TOKEN__` e `__WAHA_KEY__`) |
| `03-entrevistas-transcricoes/` | Transcrições das entrevistas (Camila, Luana, Arthur e mais duas) |
| `04-materiais-e-imagens/` | Proposta/apresentação da vaga em PDF e as imagens das selecionadas para o chefe (HTML + gerador) |
| `05-scripts-api/` | Scripts de apoio usados no processo (chaves removidas) |

**Segredos não estão na pasta.** Os tokens ficam em: FullFunnel (Settings, Private Integrations), WAHA (painel do servidor), n8n (nós dos workflows) e no Lovable (variáveis do projeto). Nos scripts, troque `__FF_TOKEN__` e `__WAHA_KEY__` pelos valores reais. Recomendo rotacionar os tokens, pois estavam escritos direto nos nós do n8n.

## 2. A vaga
- Estágio em Produto, CS e Ops. 100% remoto, 6h por dia, horário comercial flexível dentro do comercial.
- Bolsa igual ou maior que a pretensão informada pela pessoa. Sem outros benefícios além da bolsa.
- Desenvolvimento é cerca de 20% do tempo; o resto é automação, integração, processos documentados, trilha de treinamentos e dailies com o gestor.
- Não há contato direto com aluno (o suporte repassa demandas). Aviso: o texto da vaga em alguns lugares sugere contato com público; Patrícia disse que ia revisar.
- Resposta a todos até sexta-feira (11/12). A empresa entra em férias coletivas, então a entrada pode ficar para o ano seguinte.
- Critérios de avaliação (nota 1 a 3 cada, total /15): Resolutividade, Proatividade, Inteligência emocional, Dedicação exclusiva, Aprendizado.

## 3. Estado atual dos candidatos
- **Selecionadas pela Patrícia (09/12):** Camila Alvarenga Enseñat e Luana Dias Caser.
  - Camila: 6º período Sistemas de Informação, Volta Redonda RJ, início imediato, pretensão R$ 1.500 a 1.800 (flexível). Contato FF `4g2IMQO0hAoe9vi4481v`.
  - Luana: Ciência da Computação, Guarapari ES, estagia na Assembleia Legislativa do ES (contrato termina 31/12), pretensão R$ 1.570. Há dois cadastros dela no FF; o com pretensão preenchida é `dvNeMpv7feADEFThdIc4`.
  - Imagens de apresentação para o chefe em `04-materiais-e-imagens/imagens-selecionadas-chefe/` (`camila-arsenal.png`, `luana-arsenal.png`). Gerador em `gen3.py` (Python + Edge headless; fotos `foto-*.webp`, logo `logo.png`).
- Outros em andamento (ids FF): Arthur `R6E2AoLR8kslWsg11Cp4` (entrevista feita), Diego `MROp46H9nzmxlwVsR8Ug` (09/12 13h, Meet htj-jebc-oea, foi perguntado sobre o vídeo), Samuel `XSn6RANYM32JSMnRRUZw` (10/12 10:30), Catarina `sXHvMf66Hv1qGTt7h2TJ` (14/12 14h), Gabriela `3WfndGzum6sWaCoS2rjc` (15/12 16:30), Romulo `GxXTSQLUGp9zIqADYjZJ` e Giovani `Dzd0dykbSKMUov8Swt7v` (em Qualificado), Eduarda `KqhydHqsXVPRlELI56G6`, Enzo `5pct76fmLowpqnJLfkQp`, Luiz `Qr374SUzfSMVajanHxdU` (move de 13h para 14h em 07/12).
- Pendências conhecidas: Samuel perguntou se a entrevista é online; Giovani perguntou "qual seria a vaga?"; Catarina perguntou sobre bolsa/horas (resposta curta preparada, não enviada); vários ainda não mandaram o vídeo (Gabriela, Camila antes da entrevista, Catarina, Samuel, Diego, Romulo, Giovani).

## 4. FullFunnel (GoHighLevel)
- API: `https://services.leadconnectorhq.com`, `Authorization: Bearer <FF_TOKEN>`. Header `Version: 2021-07-28` (opportunities, contacts, pipelines) e `2021-04-15` (calendars/events/appointments).
- Location `78aGzbUMYe89mnaUuPH6`. Pipeline `XUtpnglp02XulNLj1C4w`. Calendário de entrevistas `bAu0ukTgCLzzOVgr6RDD`. Link de agenda: `https://links.fullfunnel.app/widget/bookings/maria-patrcia-personal-calendar-a_sergxh1`.
- Etapas (na ordem): Candidato `286b78a0-9598-44d6-83b5-d0960b37e14f` → Qualificado `bb54295f-cd54-402d-8bbe-1d9908cdf515` → **Agendar entrevista** `5719d78a-2cb7-4d59-8178-f7ab3541bb80` (quem tiver vídeo aprovado) → Entrevista marcada `a1cf432b-2dd0-46ff-bd93-c039f7f42ce8` → Boa entrevista `a60125ff-9530-46a7-be44-2e750bd16538` → Banco `cd4932a6-8380-4040-84ca-cbbe2b8f202c` → Contratado `7d5b737d-4b6a-4d93-a1ce-7f8eeb46175d`; Desqualificado `a9abe124-631e-4c24-a115-b569e39b78ae`.
- Armadilhas da API: `opportunities/search` devolve `contact.tags=[]`, então leia `GET /contacts/{id}` para tags. `PUT /opportunities/pipelines` exige `position` em cada etapa e não aceita `locationId`. `PUT /calendars/events/appointments` exige `assignedUserId` de membro do calendário (Suporte MBC `0wsbKK5ljc8nGjXj5QOq`). A pretensão salarial fica no campo "Qual sua pretensão de remuneração mensal?" do contato.
- Tags: `pedido-video-enviado`, `link-agenda-enviado`, `entrevista-confirmada`, `sem-entrevista`, `whatsapp-invalido`, `convite-whatsapp-enviado` (convite antigo, não usar).

## 5. Fluxo do processo (regras de negócio)
1. Candidato se inscreve (formulário) e entra em **Candidato**.
2. Se qualificado, vai para **Qualificado** e o fluxo n8n envia o **pedido de vídeo** (até 2 min, por que quer entrar na MBC; pode ser pelo celular). Tag `pedido-video-enviado`.
3. Patrícia assiste. Se gostar, move o card para **Agendar entrevista** (ou, se já agendou sozinho, coloca a tag `entrevista-confirmada`). O fluxo envia o **link da agenda** e adiciona `link-agenda-enviado` e `entrevista-confirmada`.
4. Ao agendar, o workflow "mover" leva o card para **Entrevista marcada**.
5. **Lembretes** (1 dia e 1 hora antes) só vão para quem tem `entrevista-confirmada`; `sem-entrevista` nunca recebe.
6. Entrevista conduzida com o roteiro (abertura, perguntas, fechamento) e notas 1 a 3 nos 5 critérios.
- Tom das mensagens: respeitoso, curto, humano; evitar texto longo, chato ou que soe antiético. A Patrícia reprovou versões diretas demais. Usar vírgulas em vez de travessões.
- Prefere respostas curtas e que o Claude aja em vez de perguntar o óbvio.

## 6. Workflows n8n (`https://n8n.atendimentombc.tech`)
- `VHlhNUheY8yTvcn2` convite (ativo): pedido de vídeo e link de agenda, de 5 em 5 min, um por vez, 25 s de intervalo.
- `QB9moirFuGJhZrcY` lembretes (ativo).
- `brVD1qmoMKONshTs` mover para Entrevista marcada (ativo).
- Existe um workflow antigo de convite no FF (`f3c9db3f`), em rascunho. Não mexer.
- Atualizar workflow via MCP re-ativa o fluxo; despublicar quando for testar.
- Os códigos estão em `02-n8n-workflows/`.

## 7. WhatsApp (WAHA)
- `https://waha.atendimentombc.tech/api`, header `X-Api-Key`, sessão `ChatwootApi`.
- `GET /contacts/check-exists?phone=...&session=ChatwootApi` devolve `numberExists` e `chatId` (formato `@lid`). `POST /sendText` com `{session, chatId, text}`. `GET /messages?session=...&chatId=...` lê conversa. `DELETE /api/ChatwootApi/chats/{chatId}/messages/{messageId}` apaga mensagem.
- Falha do chip "Fullzapp" é um canal WhatsApp separado do FF (reconectar no FF). O WAHA está ok.

## 8. App de triagem (`01-sistema-triagem/`)
- Lovable "Open Field Workshop", https://open-field-workshop.lovable.app, projeto `e705e9e1-4cc7-4343-b330-63f4a24b5bcb`. GitHub `https://github.com/bustiferramentas-web/blank-canvas-41.git`.
- Stack: TanStack Start (`createServerFn`), Supabase tabela `settings` com chaves `prompt`, `interview:<cid>`, `note:<cid>`, `hold:<cid>`, `score:<cid>`, `last_sync`, `last_error`.
- Arquivos-chave: `src/lib/stages.ts` (etapas, critérios), `src/lib/triagem.server.ts` e `triagem.functions.ts` (servidor), `src/lib/roteiro-fixo.ts` (abertura e fechamento fixos da entrevista, `PRAZO_RETORNO`), `src/routes/index.tsx` (tela), `prompts/entrevista.md` e `prompts/classificador.md` (prompts da IA).
- Publicar: commit local, `git fetch` + `git rebase FETCH_HEAD`, `git push https://github.com/bustiferramentas-web/blank-canvas-41.git HEAD:main` e depois deploy do projeto no Lovable. Autor do commit: Maria Patrícia.
- Roteiros antigos só atualizam com "Gerar de novo". O Kanban "Em espera" tinha um bug (linhas `hold` nulas contadas); já corrigido.

## 9. Pendências sugeridas
1. Responder Samuel, Giovani e Catarina (rascunhos acima).
2. Quando aprovar o vídeo de Diego, Camila, Samuel, Catarina e Gabriela, mover para Agendar entrevista (ou tag `entrevista-confirmada`).
3. Mandar as imagens da Camila e da Luana ao chefe; decidir resposta a todos até sexta (11/12).
4. Combinar data de início com as selecionadas (férias coletivas).
5. Rotacionar tokens (FF, WAHA, OpenAI) e tirá-los dos nós do n8n.
6. Revisar o texto da vaga (retirar qualquer menção a contato direto com aluno).
