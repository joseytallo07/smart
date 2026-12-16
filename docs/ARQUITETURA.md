# Arquitetura — SmartCity JC

## Visão geral
Cliente web/mobile → API Express → middleware JWT/autorização → serviços/rotas → Prisma ORM → PostgreSQL.

## Entidades e relacionamentos
- User 1:N Post
- User 1:N Comment
- User 1:N Support
- Category 1:N Post
- Post 1:N Comment
- Post 1:N Support
- Post 1:N Image
- Post 1:N StatusLog

## Casos de uso
Cidadão: cadastrar-se, autenticar-se, visualizar ocorrências, publicar, comentar, apoiar, editar/excluir publicação própria e consultar histórico.
Administrador: gerenciar categorias, moderar conteúdo, atualizar status e consultar indicadores.

## Segurança
JWT Bearer, bcrypt para hash de senhas, validação Zod, Helmet, CORS configurável e rate limit básico.

## Códigos HTTP
- 200: consulta ou atualização concluída.
- 201: recurso criado.
- 204: exclusão concluída sem conteúdo.
- 400: corpo ou parâmetros inválidos.
- 401: token ausente, inválido ou expirado.
- 403: usuário autenticado sem permissão.
- 404: recurso não encontrado.
- 409: conflito, como e-mail repetido ou apoio duplicado.
- 500: erro interno inesperado.
