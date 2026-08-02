# English Hub

Современный образовательный портал для изучения английского языка.

## Стек

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS 4
- shadcn/ui-стиль компонентов
- Lucide Icons
- next-themes

## Запуск

```bash
npm install
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

## Структура

- `app/` — страницы и SEO (metadata, sitemap, robots)
- `components/` — UI, layout, cards, ads, sidebar
- `data/` — mock-данные (легко заменить на CMS/БД)
- `lib/` — утилиты и SEO-хелперы
- `types/` — общие TypeScript-типы

## Переменные окружения

Скопируйте `.env.example` и укажите публичный URL сайта:

```
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```
