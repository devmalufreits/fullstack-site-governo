# Backend (Django)

## Requisitos
- Python 3.10+

## Como executar (Windows PowerShell)
1. Ir para a pasta `backend/`.
2. Criar e ativar ambiente virtual (primeira vez):
   - `python -m venv venv`
   - `venv\Scripts\activate`
3. Instalar dependências (primeira vez):
   - `pip install -r requirements.txt`
4. Aplicar migrações do banco:
   - `python manage.py migrate`
5. (Opcional, primeira vez) Criar usuário admin:
   - `python manage.py createsuperuser`
6. Rodar servidor de desenvolvimento:
   - `python manage.py runserver`

## URLs úteis
- API base: `http://127.0.0.1:8000`
- Admin Django: `http://127.0.0.1:8000/admin`

## Observações
- Banco local: SQLite (arquivo `db.sqlite3`).
- CORS e autenticação JWT já configurados no `settings.py`.
