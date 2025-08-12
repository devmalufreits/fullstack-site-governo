# Estratégia Offline (Web)

Objetivo: permitir preenchimento do formulário sem internet e sincronização posterior, usando `localStorage`.

## 1. Armazenamento Local
- Chave por rascunho: `inscription:draft:<uuid>` (JSON)
- Índice de rascunhos: `inscription:drafts:index` (array de uuids)
- Fila de sincronização: `sync:queue` (array de objetos {uuid, action, payload, createdAt})
- Versão do schema: `app:schemaVersion` (string) para migrações simples

## 2. Estrutura do Draft (JSON)
```json
{
  "id": "<uuid>",
  "step": 1,
  "dadosPessoais": {"nome": "", "cpf": "", "nascimento": ""},
  "contato": {"telefone": "", "email": ""},
  "endereco": {"cep": "", "logradouro": "", "numero": "", "bairro": "", "cidade": "", "uf": ""},
  "socioeconomico": {"escolaridade": "", "ocupacao": "", "renda": 0, "moradia": ""},
  "familia": [{"nome": "", "parentesco": "", "idade": 0, "renda": 0}],
  "beneficios": [],
  "consentimento": false,
  "updatedAt": "2025-08-12T00:00:00.000Z",
  "schemaVersion": "1.0.0"
}
```

## 3. Eventos e UX
- Auto-save a cada mudança de campo (debounce 500ms)
- Indicador de status: "Rascunho salvo localmente" / "Pendente de sincronização"
- Botões: "Salvar rascunho", "Enviar inscrição" (cria item na `sync:queue`)
- Confirmação de envio com fallback para armazenamento local se offline

## 4. Sincronização
- Detectar `online/offline` via `window.addEventListener('online'/'offline')`
- Ao ficar `online`, processar `sync:queue` em ordem FIFO
- Endpoints previstos (backend):
  - `POST /api/inscriptions` (criar)
  - `PUT /api/inscriptions/:id` (atualizar)
- Estratégia de conflitos: last-write-wins com `updatedAt`; se conflito, alertar usuário
- Retry com backoff exponencial simples (max 5 tentativas)

## 5. Segurança
- Token JWT armazenado em `localStorage` (ou `httpOnly` cookie se adotado)
- Criptografia de dados sensíveis: não armazenar campos extremamente sensíveis no `localStorage` por longos períodos
- Limpeza de rascunhos: permitir exclusão manual e limpeza automática após envio confirmado

## 6. Testes
- Simular offline no DevTools
- Garantir persistência após reload
- Testar cenários de conflito e falhas de rede
