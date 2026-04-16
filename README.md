# RAG Studio Final User

Front-end em **React com Next.js + TypeScript + App Router + Tailwind CSS** com visual simples, caro e refinado.

## O que esta versão entrega

- login simples via `temp-login`
- login Google via Google Identity Services
- workspace único com:
  - upload
  - biblioteca por coleção
  - preview do texto extraído
  - chat RAG no mesmo fluxo
- normalização do storage PHP de `snake_case` para `camelCase`
- remoção de **BOM** para evitar `﻿` e outros caracteres invisíveis no preview
- sessão em cookie httpOnly no front

## Fluxo da experiência

1. usuário entra com login simples ou Google
2. define ou reaproveita a última `collectionId`
3. envia o arquivo
4. vê a biblioteca da coleção
5. escolhe o documento
6. visualiza o preview já limpo
7. pergunta ao documento no painel lateral

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abra `http://localhost:3000`.

## Variáveis

```env
NEXT_PUBLIC_API_BASE_URL=https://python-rag-api-948s.onrender.com
VECTOR_API_BASE_URL=https://armazenamentoarquivos.com.br/api-vectordb
NEXT_PUBLIC_GOOGLE_CLIENT_ID=seu_google_web_client_id.apps.googleusercontent.com
```

## Observações importantes

- Não coloque chaves reais no código.
- A chave OpenAI usada em testes no terminal deve ser **revogada/rotacionada**.
- O campo de API key no chat envia a chave apenas na chamada atual para o backend e não persiste no projeto.

## Rotas principais

- `/login` — entrada simples + Google
- `/workspace` — experiência principal única

## Route handlers

- `POST /api/auth/temp-login`
- `POST /api/auth/google`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/files/process-upload`
- `POST /api/rag/query`
- `GET /api/storage/list`
- `GET /api/storage/document`
- `GET /api/storage/text`

## Estrutura resumida

```text
app/
  (auth)/login/page.tsx
  workspace/page.tsx
  api/
components/
lib/
```
