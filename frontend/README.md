# Frontend (React)

Este diretório conterá o app React na Fase 3.

## Requisitos
- Node.js v18+

## Como executar (Windows PowerShell)
1. Ir para a pasta `frontend/`.
2. Instalar dependências (primeira vez):
   - `npm install`
3. Iniciar aplicativo:
   - `npm start`
4. URL:
   - `http://localhost:3000`

## Notas
- O `package.json` possui `"proxy": "http://localhost:8000"`, então as chamadas `/api/...` são redirecionadas ao backend Django local.
- Tokens JWT são salvos em `localStorage` (`access`, `refresh`).
- Suporte offline: rascunhos e fila de sincronização (botão "Sincronizar agora" no topo).

## Próximos passos (Fase 3)
- Implementar páginas: Login, Registro, Formulário, Dashboard, Admin
- Implementar salvamento offline e fila de sync
