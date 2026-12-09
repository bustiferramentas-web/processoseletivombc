# Triagem de candidatos MBC

Lê as respostas do formulário da vaga na FullFunnel, classifica cada candidato com a OpenAI e mostra tudo numa tela de leitura rápida, com acesso por senha.

Secrets: APP_PASSWORD, FF_TOKEN, OPENAI_API_KEY, OPENAI_MODEL, FF_LOCATION_ID, FF_FORM_ID, FF_PIPELINE_ID, FF_APP_URL (opcional), WEBHOOK_SECRET (opcional, para n8n).

Sincroniza ao abrir, no botão "Sincronizar" e a cada 5 minutos (POST /api/public/hooks/sync).
