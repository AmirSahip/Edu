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

В `.env` уже заготовлены пулы Supabase:

- `DATABASE_URL` — transaction pooler `:6543` + `?pgbouncer=true` (приложение)
- `DIRECT_URL` — session pooler `:5432` (миграции Prisma)

```bash
# 1. Подставьте пароль БД вместо [YOUR-PASSWORD] в DATABASE_URL и DIRECT_URL
# 2. Схема + клиент
npx prisma generate
npx prisma migrate dev --name init
# или без истории миграций на пустой БД:
# npx prisma db push

# 3. USE_MEMORY_DB=false  →  работать с Postgres
npm run dev
```

Локально без Supabase: `USE_MEMORY_DB=true` (in-memory demo) или `docker compose up -d` + локальный `DATABASE_URL`.

Схема: `prisma/schema.prisma`. Runtime data layer сейчас — memory store; сервисы совместимы с Prisma-моделями.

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
