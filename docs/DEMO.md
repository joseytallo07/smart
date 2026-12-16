# Roteiro de demonstração (7 minutos)

1. Abrir `/docs` e apresentar os grupos de endpoints.
2. `POST /api/auth/register`: cadastrar um cidadão.
3. `POST /api/auth/login`: obter JWT e autorizar no Swagger.
4. `GET /api/categories`: copiar o UUID de uma categoria.
5. `POST /api/posts`: registrar um problema urbano.
6. `GET /api/posts`: demonstrar consulta e paginação.
7. `POST /api/posts/{id}/comments` e `/supports`: demonstrar relacionamento.
8. Tentar `PATCH /api/posts/{id}/status` como cidadão: esperar 403.
9. Autenticar como administrador e repetir a alteração: esperar 200.
10. Consultar `GET /api/posts/{id}` e mostrar histórico.

Antes da apresentação, executar migrações e seed e testar as credenciais de demonstração.
