# SmartCity JC — API REST

**Uma cidade conectada começa com pessoas participativas.**

API REST de uma plataforma de participação cidadã para registrar, compartilhar e acompanhar problemas urbanos de João Câmara/RN.

## Funcionalidades
- Cadastro e login de usuários com JWT.
- Perfis com papéis `CITIZEN` e `ADMIN`.
- CRUD de ocorrências, com categoria, endereço e coordenadas.
- Comentários e apoios às ocorrências.
- Histórico de alterações de status.
- Painel administrativo com indicadores.
- Filtros, busca e paginação.
- Documentação Swagger UI.

## Tecnologias
Node.js, Express, PostgreSQL, Prisma ORM, JWT, bcryptjs, Zod e Swagger UI.

## Pré-requisitos
- Node.js 18 ou superior
- PostgreSQL 14 ou superior
- npm

## Configuração
1. Clone o repositório.
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Crie um banco PostgreSQL chamado `smartcity_jc`.
4. Copie `.env.example` para `.env` e ajuste `DATABASE_URL` e `JWT_SECRET`.
5. Gere o Prisma Client e aplique as migrações:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
6. Popule as categorias iniciais e o administrador:
   ```bash
   npx prisma db seed
   ```
   Para habilitar o seed, adicione ao `package.json`:
   ```json
   "prisma": { "seed": "node prisma/seed.js" }
   ```
7. Inicie em modo desenvolvimento:
   ```bash
   npm run dev
   ```

API: http://localhost:3000  
Swagger: http://localhost:3000/docs  
Health check: http://localhost:3000/health

## Administrador inicial para demonstração
- E-mail: `admin@smartcityjc.local`
- Senha: `Admin12345!`

**Troque essa senha e não use essas credenciais em produção.** O seed cria o administrador apenas se ele ainda não existir. Para produção, crie o administrador por um processo seguro.

## Exemplos de uso

### Cadastro
`POST /api/auth/register`
```json
{
  "name": "Maria Silva",
  "email": "maria@email.com",
  "password": "SenhaForte123"
}
```

### Login
`POST /api/auth/login`
```json
{
  "email": "maria@email.com",
  "password": "SenhaForte123"
}
```
Copie `accessToken` e use em **Authorize** no Swagger como `Bearer <token>`.

### Criar ocorrência
`POST /api/posts` (autenticado)
```json
{
  "title": "Buraco na Rua Central",
  "description": "Há um buraco que oferece risco a motoristas e pedestres.",
  "categoryId": "UUID_DA_CATEGORIA",
  "address": "Rua Central, Centro, João Câmara/RN",
  "latitude": -5.537,
  "longitude": -35.819,
  "imageUrls": []
}
```

### Alterar status
`PATCH /api/posts/ID/status` (administrador)
```json
{
  "status": "IN_PROGRESS",
  "note": "Ocorrência encaminhada para análise."
}
```

## Endpoints principais

| Método | Rota | Acesso |
|---|---|---|
| POST | `/api/auth/register` | Público |
| POST | `/api/auth/login` | Público |
| GET | `/api/auth/me` | Autenticado |
| GET | `/api/categories` | Público |
| POST | `/api/categories` | Admin |
| GET | `/api/posts` | Público |
| GET | `/api/posts/:id` | Público |
| POST | `/api/posts` | Autenticado |
| PUT/DELETE | `/api/posts/:id` | Autor ou admin |
| PATCH | `/api/posts/:id/status` | Admin |
| GET/POST | `/api/posts/:id/comments` | Leitura pública / escrita autenticada |
| POST/DELETE | `/api/posts/:id/supports` | Autenticado |
| GET | `/api/admin/dashboard` | Admin |

## Regras de negócio
- Um cidadão pode editar ou excluir apenas suas próprias ocorrências.
- Somente administradores podem alterar o status de uma ocorrência e gerenciar categorias.
- Um usuário pode apoiar uma ocorrência apenas uma vez.
- Senhas são armazenadas com hash bcrypt.
- As rotas protegidas exigem `Authorization: Bearer TOKEN`.
- O cadastro público sempre cria usuários como `CITIZEN`; não é possível escolher o papel no formulário.

## Códigos HTTP utilizados
`200` sucesso; `201` criado; `204` operação concluída sem corpo; `400` dados inválidos; `401` não autenticado; `403` sem permissão; `404` não encontrado; `409` conflito; `500` erro interno.

## Estrutura
- `src/routes`: definição das rotas.
- `src/middlewares`: autenticação, autorização e erros.
- `src/config`: conexão Prisma.
- `prisma/schema.prisma`: modelo de dados.
- `docs/openapi.json`: documentação OpenAPI.
- `prisma/seed.js`: categorias e administrador de demonstração.

## Limitações e próximos passos
Esta entrega é uma base acadêmica funcional de API. As imagens são recebidas como URLs externas; upload real de arquivos, notificações, mapa interativo, moderação avançada, testes automatizados e integração oficial com canais da prefeitura são evoluções futuras. A plataforma não representa, por si só, um canal oficial de atendimento municipal.

## Licença
Projeto acadêmico — SmartCity JC.


## Frontend web (React + Vite)

O frontend está na pasta `frontend/`.

Com a API e o PostgreSQL em execução, abra outro terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Acesse `http://localhost:5173`. Se necessário, ajuste `VITE_API_URL` no arquivo `frontend/.env`.

O frontend oferece feed, busca e filtros, cadastro/login, criação de ocorrências, apoios, comentários, mapa e painel administrativo. Imagens são informadas por URL externa; não há upload de arquivos. O mapa exige latitude e longitude. O projeto precisa ser executado e testado no ambiente local.


## Publicação do frontend no GitHub Pages

O workflow `.github/workflows/deploy.yml` publica automaticamente a pasta `frontend/` quando houver push na branch `main`.

1. No GitHub, abra **Settings → Pages** e selecione **GitHub Actions** como fonte de publicação.
2. A API Express e o PostgreSQL precisam estar hospedados em um serviço externo; o GitHub Pages hospeda apenas o frontend estático.
3. Configure a URL pública da API em **Settings → Secrets and variables → Actions → Variables → New repository variable**:
   - Nome: `VITE_API_URL`
   - Valor: `https://SEU-DOMINIO/api` (sem barra no final).
4. Faça push para `main`. Acompanhe a publicação em **Actions**.

Sem `VITE_API_URL`, o frontend usa `http://localhost:3000/api`, endereço que só funciona no computador onde a API estiver rodando. Isso não funciona para visitantes do site publicado.
