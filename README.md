# AI Travel Kyrgyzstan

AI-планировщик путешествий по Кыргызстану: готовые и персональные маршруты, юрты, горные перевалы, карта маршрута. Интерфейс на русском, английском и кыргызском.

**Демо:** https://aiidaturgunbekch-netizen.github.io/AI-Travel/

## Два режима работы

| Режим | Что работает |
|---|---|
| **Статика (GitHub Pages)** | Весь интерфейс, готовые маршруты, генерация плана по вашим параметрам из встроенных данных, интерактивная карта на OpenStreetMap (без ключей). |
| **Полный (Express-сервер)** | Дополнительно: маршруты и описания мест от Gemini, геокодинг и построение дорог через Google Maps. |

Если сервер недоступен, приложение автоматически переходит на офлайн-данные, ничего настраивать не нужно.

## Запуск локально

```bash
npm install
cp .env.example .env   # GEMINI_API_KEY, VITE_GOOGLE_MAPS_API_KEY (необязательно для статики)
npm run dev            # http://localhost:3000, полный режим
```

Статическая сборка:

```bash
VITE_STATIC=true npm run build   # результат в dist/
```

## Деплой на GitHub Pages

Деплой автоматический (`.github/workflows/deploy.yml`) при каждом push в `main`.
Один раз включите в репозитории: **Settings → Pages → Source → GitHub Actions**.

Чтобы на Pages вместо OpenStreetMap использовалась Google Maps, добавьте переменную репозитория
`VITE_GOOGLE_MAPS_API_KEY` (Settings → Secrets and variables → Actions → Variables) и ограничьте ключ по HTTP referrer вашего домена.

## Переменные окружения

| Переменная | Назначение |
|---|---|
| `GEMINI_API_KEY` | Сервер: генерация маршрутов и описаний |
| `VITE_GOOGLE_MAPS_API_KEY` | Карта Google (иначе OpenStreetMap) |
| `VITE_STATIC` | `true`: не обращаться к серверу вообще |
| `VITE_API_BASE` | URL внешнего бэкенда, если он размещён отдельно |
| `VITE_BASE` | Базовый путь сайта (в CI `/AI-Travel/`) |
