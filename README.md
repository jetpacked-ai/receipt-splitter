# VibeSplit

A modern group expense splitter for friends and families, with **AI-powered receipt scanning**, Stripe settlements, and email summaries.

![VibeSplit](https://img.shields.io/badge/Next.js-15+-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)

## Features

- **Groups** — Create groups and invite members via shareable links
- **Expenses** — Add manually or scan receipts with OpenAI Vision (GPT-4o)
- **Splits** — Equal or custom per-person splits
- **Dashboard** — Balances, settlement suggestions, expense history
- **Stripe** — Pay owed balances via Checkout; webhooks confirm payments
- **CSV export** — Download group expense history
- **Email summaries** — Balance reports via Resend (background job)
- **Auth** — Supabase (magic link + Google OAuth)

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 15+ (App Router, RSC, Server Actions) |
| UI | Tailwind CSS, shadcn/ui-style components |
| Database | PostgreSQL + Prisma ORM |
| Auth | Supabase Auth |
| Payments | Stripe Checkout + Webhooks |
| AI | OpenAI GPT-4o Vision |
| Jobs | Inngest (receipt analysis, emails) |
| Email | Resend |

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL (Neon, Supabase, or local)
- Accounts: Supabase, Stripe, OpenAI, Resend, Inngest

### 1. Clone & install

```bash
git clone <your-repo>
cd jetpacked-recipe-master
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env.local` and fill in all values:

```bash
cp .env.example .env.local
```

### 3. Database setup

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Supabase Auth

1. Create a project at [supabase.com](https://supabase.com)
2. Enable **Email** (magic link) and **Google** providers under Authentication → Providers
3. Add redirect URL: `http://localhost:3000/auth/callback`
4. Copy URL and anon key to `.env.local`

### 5. Stripe

1. Create products aren't required — Checkout uses dynamic `price_data`
2. Install [Stripe CLI](https://stripe.com/docs/stripe-cli) for local webhooks:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET`.

### 6. Inngest (background jobs)

```bash
npx inngest-cli@latest dev
```

Runs receipt scanning and email jobs. Point Inngest at `http://localhost:3000/api/inngest`.

### 7. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/                 # App Router pages & API routes
│   ├── (app)/           # Authenticated layout (dashboard, groups)
│   ├── api/             # Webhooks, upload, export, Inngest
│   └── join/            # Public invite join flow
├── actions/             # Server Actions
├── components/          # UI & feature components
├── inngest/             # Background job functions
└── lib/                 # Prisma, Supabase, Stripe, OpenAI, balances
prisma/
└── schema.prisma        # User, Group, Member, Expense, ExpenseSplit, etc.
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:studio` | Open Prisma Studio |

## Deployment

Recommended: [Vercel](https://vercel.com) + Neon Postgres + Supabase Auth.

1. Set all env vars in Vercel
2. Run `prisma migrate deploy` against production DB
3. Register Stripe webhook: `https://your-domain.com/api/webhooks/stripe`
4. Register Inngest app sync for `/api/inngest`

## License

MIT
