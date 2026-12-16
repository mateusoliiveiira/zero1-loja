# Zer01 Conceito — Loja Online

Loja virtual da **Zer01 Conceito** (moda streetwear) com catálogo, carrinho, favoritos e checkout que **finaliza o pedido pelo WhatsApp**, além de um **painel administrativo** completo para gerenciar produtos, categorias, estoque, pedidos e clientes.

[Visitar a loja](https://zero1-loja-nextjs.vercel.app) · [Explorar o catálogo](https://zero1-loja-nextjs.vercel.app/produtos) · [Ver o checkout](src/app/api/checkout/route.ts) · [Consultar a lógica de estoque](src/lib/repositories/orders.ts)

## Do carrinho ao WhatsApp

1. O navegador envia os produtos, as variações e as quantidades. O servidor consulta os preços atuais no PostgreSQL.
2. O serviço de pedidos verifica a disponibilidade e registra o pedido e a baixa de estoque em uma única transação. Se faltar um item, a operação inteira é desfeita.
3. A mensagem do WhatsApp é montada com os dados gravados. O envio fica a cargo do cliente.

Para conferir o comportamento em desenvolvimento, use um banco local e tente comprar dois itens quando apenas um deles tiver estoque suficiente. O resultado esperado é que o pedido seja recusado e o estoque dos dois produtos permaneça inalterado.

## ✨ Funcionalidades

### Loja (área pública)
- **Home** com banner, categorias em destaque e produtos em destaque
- **Catálogo** (`/produtos`) com busca, filtros (categoria, tamanho, cor, marca, preço) e ordenação resolvidos no servidor
- **Página do produto** (`/produtos/[slug]`) com galeria de imagens, seleção de tamanho e cor
- **Ofertas** (`/ofertas`) com os produtos em promoção
- **Favoritos** (`/favoritos`) e **carrinho** (`/carrinho`) salvos no navegador
- **Checkout** (`/checkout`): o pedido é gravado no banco e o cliente é redirecionado ao WhatsApp da loja com a mensagem do pedido já montada
- Botão flutuante de WhatsApp, `sitemap.xml` e `robots.txt` gerados automaticamente

### Painel administrativo (`/admin`)
- Login com e-mail e senha (NextAuth + bcrypt); todas as rotas `/admin/**` são protegidas por middleware
- **Dashboard** com visão geral da loja
- **Produtos**: criar, editar, ativar/desativar, destacar, preço promocional, tamanhos, cores e imagens
- **Categorias**: CRUD com imagem de capa e ordem de exibição
- **Estoque**: ajuste rápido e alerta de estoque mínimo
- **Pedidos**: listagem, detalhes e mudança de status (`PENDENTE → CONFIRMADO → EM_PREPARACAO → PRONTO → CONCLUIDO` ou `CANCELADO`)
- **Clientes**: cadastro gerado automaticamente a partir dos pedidos
- **Configurações** da loja (nome, WhatsApp etc.)

A validação dos dados do checkout usa Zod.

## 🛠️ Tecnologias

| Camada | Stack |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org/) (App Router) + React 19 |
| Linguagem | TypeScript |
| Banco de dados | PostgreSQL (Docker em dev, [Neon](https://neon.tech/) em produção) |
| ORM / migrações | Prisma 7 + `pg` |
| Autenticação | NextAuth (Auth.js) + bcryptjs |
| Validação | Zod |
| Deploy | Vercel |

## 📁 Estrutura

```
├── prisma/
│   ├── schema.prisma        # Modelos: Category, Product, Order, Customer, AdminUser, StoreSettings...
│   ├── migrations/          # Migrações SQL
│   └── seed.ts              # Seed idempotente (categorias, produtos, admin e configurações)
├── public/images/           # Logo, banner, imagens de categorias e produtos
├── src/
│   ├── app/
│   │   ├── (loja)/          # Páginas públicas: home, produtos, ofertas, favoritos, carrinho, checkout
│   │   ├── admin/           # Login e painel (dashboard, produtos, categorias, estoque, pedidos, clientes, configurações)
│   │   └── api/             # /api/produtos, /api/checkout, /api/auth
│   ├── components/          # Componentes da loja e do admin
│   ├── lib/
│   │   ├── repositories/    # Acesso ao banco (products, orders, categories, customers...)
│   │   ├── auth.ts          # Configuração do NextAuth
│   │   ├── whatsapp.ts      # Geração dos links wa.me
│   │   └── ...              # Contextos de carrinho/favoritos, formatação, validação
│   └── types/
├── middleware.ts            # Proteção das rotas /admin
└── docker-compose.yml       # PostgreSQL local
```

## 🚀 Como rodar localmente

### Pré-requisitos
- **Node.js 22+**
- **Docker** (para o PostgreSQL local) — ou qualquer Postgres acessível

### Passo a passo

```bash
# 1. Clonar e instalar dependências
git clone https://github.com/mateusoliiveiira/zero1-loja.git
cd zero1-loja
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env
# edite o .env (veja a tabela abaixo) e gere o segredo:
openssl rand -base64 32   # cole o resultado em NEXTAUTH_SECRET

# 3. Subir o banco
npm run db:up

# 4. Aplicar migrações e popular o banco
npm run db:migrate
npm run db:seed

# 5. Iniciar o servidor
npm run dev
```

Acesse:
- Loja: <http://localhost:3000>
- Admin: <http://localhost:3000/admin> (login com `ADMIN_EMAIL` / `ADMIN_PASSWORD` do `.env`)

> ⚠️ Troque a senha do administrador depois do primeiro acesso.

## 🔐 Variáveis de ambiente

| Variável | Descrição |
| --- | --- |
| `DATABASE_URL` | String de conexão do PostgreSQL |
| `NEXTAUTH_SECRET` | Segredo aleatório usado para assinar as sessões |
| `NEXTAUTH_URL` | URL base da aplicação (ex.: `http://localhost:3000`) |
| `NEXT_PUBLIC_SITE_URL` | URL pública do site (metadata, sitemap, Open Graph) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | WhatsApp que recebe os pedidos — só dígitos, com DDI e DDD (ex.: `5518999999999`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Credenciais do administrador criado pelo seed |

O número de WhatsApp também pode ser alterado pelo painel em **Configurações**; o valor salvo no banco tem prioridade sobre o `.env`.

> Nunca faça commit do arquivo `.env` — ele já está no `.gitignore`.

## 📜 Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Inicia o build de produção |
| `npm run lint` | Lint do projeto |
| `npm run db:up` / `db:down` | Sobe / derruba o Postgres no Docker |
| `npm run db:migrate` | Cria e aplica migrações (desenvolvimento) |
| `npm run db:deploy` | Aplica migrações pendentes (produção) |
| `npm run db:seed` | Popula o banco (idempotente, não apaga dados) |
| `npm run db:studio` | Abre o Prisma Studio |

## ☁️ Deploy (Vercel + Neon)

1. Crie um banco no **Neon** e copie a connection string.
2. Importe o repositório na **Vercel**.
3. Cadastre as variáveis de ambiente acima (com `NEXTAUTH_URL` e `NEXT_PUBLIC_SITE_URL` apontando para o domínio de produção).
4. A Vercel usa o script `vercel-build`, que roda `prisma migrate deploy` antes do `next build`.
5. Rode o seed uma vez contra o banco de produção: `DATABASE_URL="..." npm run db:seed`.

## 🗺️ Próximos passos

- Estoque por variação (tamanho + cor) com uma tabela `ProductVariant` — hoje o estoque é agregado por produto
- Upload de imagens para um provedor externo (Cloudinary, S3 ou Vercel Blob)
- Pagamento online integrado

---

Feito com 🖤 para a **Zer01 Conceito**.
