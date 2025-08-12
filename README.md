# Aplicação Web para Cadastro em Programa Social

## Visão Geral
Esta é uma aplicação web desenvolvida com Django (Python) no backend e React no frontend, usando SQLite como banco de dados. Permite cadastro de usuários carentes, coleta de dados socioeconômicos, geração de PDF e gerenciamento de inscrições por administradores. Suporte parcial offline via localStorage.

## Tecnologias Utilizadas
- **Backend**: Python, Django, Django REST Framework, ReportLab (PDF).
- **Frontend**: React, Axios (API), React Router, Bootstrap (UI).
- **Banco de Dados**: SQLite.
- **Outros**: LocalStorage (offline drafts), Jest (testes).

## Requisitos para Execução Local
- Python 3.10+
- Node.js v18+
- Navegador moderno (Chrome/Firefox)

## Passo a Passo (Windows)

1) Abra DOIS terminais (PowerShell) na raiz do projeto: `projeto-app-governo/`.

2) Backend (Django) — Terminal 1
- Ir para a pasta backend:
  - `cd backend`
- Criar e ativar venv (apenas na primeira vez):
  - `python -m venv venv`
  - `venv\Scripts\activate`
- Instalar dependências (apenas na primeira vez):
  - `pip install -r requirements.txt`
- Aplicar migrações:
  - `python manage.py migrate`
- (Opcional, primeira vez) Criar usuário admin:
  - `python manage.py createsuperuser`
- Iniciar servidor:
  - `python manage.py runserver`
- URLs:
  - API e Admin: `http://127.0.0.1:8000`
  - Django Admin: `http://127.0.0.1:8000/admin`
  - Login usa e-mail + senha (ver abaixo)

3) Frontend (React) — Terminal 2
- Ir para a pasta frontend:
  - `cd frontend`
- Instalar dependências (apenas na primeira vez):
  - `npm install`
- Iniciar o app (IMPORTANTE: dentro de `frontend/`):
  - `npm start`
- URL:
  - App: `http://localhost:3000`
  - O frontend usa proxy para a API do backend automaticamente.

4) Encerrar
- Para parar cada servidor, volte ao terminal e pressione `Ctrl + C`.

### Funcionalidades Principais
- **Cadastro/Login**: Crie conta e acesse.
- **Login por e-mail**: Autenticação feita com e-mail + senha (não por username).
- **Inscrição**: Preencha form; gere PDF para download.
- **Admin**: Acesse /admin ou painel custom; liste/filtre/editar inscrições.
- **Offline Parcial**: Forms salvos em localStorage; sync manual ao reconectar.

### Dicas e Problemas Comuns
- **Erro "Missing script: start"**: Você rodou `npm start` na pasta errada. Entre em `frontend/` e rode `npm start` lá.
- **Ativar venv**: Antes de `python manage.py ...`, ative o venv com `venv\Scripts\activate` no terminal do backend.
- **CORS**: O backend já está com `django-cors-headers` configurado.
- **Tokens**: O frontend renova o token automaticamente em 401.
- **Offline**: Se estiver offline, as inscrições vão para uma fila. Ao voltar online, sincronizam. Botão "Sincronizar agora" no topo.
 - **Falha no login após registro**:
   - O login é por e-mail. Garanta que registrou com e-mail válido.
   - Reinicie o backend após atualizações (Ctrl+C e `python manage.py runserver`).
   - Verifique no Admin (`/admin`) se o seu usuário tem o campo e-mail preenchido.
   - Teste o endpoint manualmente: `POST /api/token/by-email/` com `{ "email": "seu@email", "password": "senha" }`.

### Endpoints Úteis
- `POST /api/register/` — cadastro de usuário (requer e-mail único).
- `POST /api/token/by-email/` — autenticação via e-mail + senha.
- `POST /api/token/refresh/` — refresh do token JWT.
- `GET/POST /api/inscriptions/` — CRUD de inscrições (autenticado).
- `GET /api/inscriptions/{id}/pdf/` — download do PDF.

### Quick Start (comandos)
Backend (PowerShell em `backend/`):
```
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Frontend (PowerShell em `frontend/`):
```
npm install
npm start
```

### Contribuições e Notas
- Para escalabilidade: Migre SQLite para PostgreSQL.
- Segurança: Use HTTPS em produção.
- Contate para discussões adicionais.

Desenvolvido por Maria Luiza Paschoal, Agosto 2025.