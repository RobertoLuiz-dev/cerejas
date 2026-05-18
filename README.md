# Cereja's

Aplicação Next.js para gestão de encomendas, clientes, agenda, faturação e portal do cliente.

## Stack

- Next.js 16
- NextAuth v5
- Prisma + PostgreSQL
- Tailwind CSS 4

## Arquitetura recomendada para produção

Este projeto está preparado para deploy no Vercel usando PostgreSQL gerido (Supabase ou Neon) com Prisma 7 neste padrão:

- `DATABASE_URL`: URL com pooler para runtime da aplicação
- `DIRECT_URL`: URL direta para migrations e tarefas administrativas

## 1. Criar e configurar o banco

Crie um projeto PostgreSQL gerido no Supabase ou Neon.

Se usar Supabase, copie duas connection strings:

- Pooler / transaction mode para `DATABASE_URL`
- Direct connection para `DIRECT_URL`

Exemplo de variáveis esperado em [.env.example](.env.example).

## 2. Configurar variáveis locais

Crie um ficheiro `.env` com base em `.env.example`.

Variáveis mínimas:

```env
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
NEXTAUTH_URL="http://localhost:3001"
AUTH_SECRET="gere-um-segredo-forte"
```

Para gerar um segredo:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## 3. Instalar dependências

```bash
npm install
```

## 4. Preparar Prisma

Gerar client:

```bash
npm run db:generate
```

Aplicar migrations ao banco:

```bash
npm run db:deploy
```

Se estiver a desenvolver schema localmente:

```bash
npm run db:migrate
```

Abrir Prisma Studio:

```bash
npm run db:studio
```

Observação:

- Runtime da app usa `DATABASE_URL`
- Prisma CLI usa `DIRECT_URL` quando disponível

## 5. Correr localmente

```bash
npm run dev
```

App local:

- `http://localhost:3001`

## 6. Criar primeiro utilizador admin

O registo público cria contas com role `CLIENTE`.

Para promover um utilizador a admin:

```bash
npm run user:make-admin -- email@exemplo.com
```

Depois desse passo, entre com esse utilizador e aceda a:

- `/dashboard/utilizadores`

## 7. Fluxo de teste completo

### Cliente

1. Criar conta na landing page
2. Fazer login
3. Aceder ao portal em `/portal`

### Staff/Admin

1. Entrar com utilizador admin
2. Criar/editar cliente em `/dashboard/clientes`
3. Associar utilizador cliente em `/dashboard/utilizadores`
4. Criar pedido em `/dashboard/pedidos`
5. Criar fatura em `/dashboard/cobranças`

### Validar portal do cliente

1. Login como cliente
2. Ver pedido em `/portal/pedidos`
3. Ver fatura em `/portal/fatura`
4. Ver agenda em `/portal/agenda`
5. Ver dados em `/portal/perfil`

## 8. Deploy no Vercel

Adicionar estas env vars no projeto Vercel:

- `DATABASE_URL`
- `DIRECT_URL`
- `NEXTAUTH_URL`
- `AUTH_SECRET`

Valores:

- `NEXTAUTH_URL` deve ser a URL pública do projeto, por exemplo `https://cerejas.vercel.app`
- `DATABASE_URL` deve ser a URL com pooler
- `DIRECT_URL` deve ser a URL direta

Depois do deploy, aplique as migrations no banco de produção:

```bash
npm run db:deploy
```

## 9. Comandos úteis

```bash
npm run dev
npm run build
npm run lint
npm run db:generate
npm run db:migrate
npm run db:deploy
npm run db:studio
npm run user:make-admin -- email@exemplo.com
```

## 10. Se o registo devolver erro 500

Verifique primeiro:

1. `DATABASE_URL` correta
2. `DIRECT_URL` correta
3. Banco acessível
4. Migrations aplicadas
5. Servidor reiniciado após alterar `.env`

Na maioria dos casos, o problema é uma connection string incorreta do provider.
