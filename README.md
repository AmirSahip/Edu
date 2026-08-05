# English Hub — образовательная платформа

Production-ready foundation: Next.js 15, TypeScript, Tailwind, Auth.js, feature-based architecture, Prisma + PostgreSQL schema, memory DB for local demo.

## Быстрый старт (без Docker)

```bash
npm install
cp .env.example .env   # USE_MEMORY_DB=true
npm run dev
```

Демо-аккаунты:

| Email | Password | Role |
|-------|----------|------|
| demo@english-hub.test | password123 | USER (FREE) |
| admin@english-hub.test | password123 | ADMIN (PREMIUM) |

## PostgreSQL / Supabase

- `DATABASE_URL` — transaction pooler `:6543` + `pgbouncer=true` (runtime)
- `DIRECT_URL` — session pooler `:5432` (миграции)

**Почему «прыгал» прогресс:** на Vercel память serverless-инстансов не общая. Прогресс
теперь в Postgres. На production memory mode отключён, если задан `DATABASE_URL`.

Vercel → Environment Variables:

```
DATABASE_URL=...
DIRECT_URL=...
USE_MEMORY_DB=false
AUTH_SECRET=...
AUTH_URL=https://your-app.vercel.app
NEXT_PUBLIC_SITE_URL=https://your-app.vercel.app
```

```bash
npx prisma db push
npm run db:seed
npm run dev
```

Локально без БД: `USE_MEMORY_DB=true` только на своей машине.

## Архитектура features/

- `auth` — Auth.js, session, register/login
- `lessons` — уроки, категории, прогресс start/continue/complete
- `progress` — favorites, XP actions
- `dashboard` — личный кабинет
- `quiz` — квизы после уроков
- `vocabulary` — словарь + my vocabulary + TTS stub
- `comments` — комментарии, лайки, рейтинг
- `subscription` — FREE/PREMIUM + payment abstraction
- `admin` — CMS-панель
- `ads` — AdBanner (AdSense-ready)
- `analytics` — GA/Clarity/PostHog stubs
- `search` — unified search
- `notifications` — очередь уведомлений (stub)

## Ключевые маршруты

- `/` — hero, категории, уроки, статьи, continue learning, рекомендации
- `/dashboard` — XP, streak, achievements, статистика
- `/lessons/[slug]` — урок, квиз, рейтинг, комментарии, избранное
- `/dictionary`, `/my-vocabulary`
- `/favorites`, `/pricing`, `/admin`
- `/search`

## Масштабирование

- Платежи: `features/subscription/services/payments.service.ts` (Stripe / CloudPayments / Kaspi)
- AdSense: `features/ads/components/ad-banner.tsx`
- Analytics env: `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_CLARITY_ID`, `NEXT_PUBLIC_POSTHOG_KEY`
- AI / mobile: сервисы изолированы от UI
