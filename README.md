# Sieve

Вставляєш посилання (або текст) вакансії — отримуєш звіт про розбіжності між вимогами
та власним стеком: скільки "must have" покрито, які блокери (мова, локація, досвід)
спрацювали, і чи варто взагалі відгукуватись.

## Що вміє застосунок

- **Inbox** (`/`) — черга оброблених вакансій зі статусами `QUEUED → PROCESSING → DONE/FAILED`
  та миттєвим score-індикатором.
- **Report** (`/j/:id`) — детальний розбір однієї вакансії: покриття вимог (`have` / `partial` /
  `missing`), жорсткі й м'які блокери, витягнутий стек технологій, вердикт (`strong` / `worth` /
  `skip`) з коротким обґрунтуванням. Покриття вимог можна скоригувати вручну.
- **Profile** (`/profile`) — власний профіль: цільові посади та навички з рівнем володіння
  й досвідом у роках — саме з ним звіряються вакансії.
- **Filters** (`/filters`) — власні правила автоматичного відсіву/позначення вакансій
  за ключовими термінами (мова, досвід, локація, дозвіл на роботу тощо).
- **Resume** (`/resume`) — ATS-перевірка резюме (парсинг PDF на клієнті, збіг ключових слів,
  структура, форматування) — загальна або прив'язана до конкретної вакансії.
- **Insights** (`/insights`) — агрегована статистика попиту на навички за проаналізованими
  вакансіями: де є прогалини, що вже покрито, медіанний score.

## Стек

- [React 19](https://react.dev/) + [React Compiler](https://react.dev/learn/react-compiler)
- [TypeScript](https://www.typescriptlang.org/) (strict)
- [Vite](https://vite.dev/) + [Tailwind CSS v4](https://tailwindcss.com/)
- [React Router v7](https://reactrouter.com/)
- [pdfjs-dist](https://mozilla.github.io/pdf.js/) — витяг тексту з PDF-резюме на клієнті
- ESLint (flat config) + typescript-eslint

## Архітектура

Уся комунікація з бекендом іде через єдиний інтерфейс `SieveApi`
(`src/api/client.ts`), реалізований поверх `fetch` (`src/api/http.ts`). Мок-сервера
більше немає — застосунок ходить у NestJS-бекенд за адресою `VITE_API_URL`.

Оновлення джоб приходять нативним WebSocket-каналом `/jobs` (`src/api/transport.ts`):
канал односторонній і не має реплею, тому після кожного `open` стор звіряється через
`GET /jobs`. Перепідключення — з експоненційною паузою; код закриття `1008` означає
розбіжність origin із `CORS_ORIGIN` бекенду й не ретраїться.

Резюме та ATS підключені до бекенду; PDF розбирається на клієнті, а на сервер іде
текст плюс сигнали розкладки (`layout`). Insights бекенд ще не віддає — метод
`SieveApi.getInsights` кидає `NotImplementedError`, а роут показує стан
«Not connected yet».

Стан застосунку — простий зовнішній стор на `useSyncExternalStore`
(`src/store/store.ts`), без Redux/Zustand.

```
src/
├── api/          # SieveApi-контракт, типи домену, HTTP-клієнт і WS-транспорт
├── app/          # App.tsx (роутинг), AppShell, тема
├── components/   # UI-кіт, домен-компоненти, графіки
├── i18n/         # рядки інтерфейсу
├── lib/          # утиліти (форматування, PDF, class-merge)
├── routes/       # сторінки (Inbox, Report, Profile, Filters, Resume, Insights)
└── store/        # глобальний стан
```

## Розробка

Пакетний менеджер — **pnpm** (не npm/yarn).

```bash
pnpm install      # встановити залежності
pnpm dev          # dev-сервер з HMR
pnpm build        # tsc -b && vite build
pnpm preview      # локальний перегляд production-збірки
pnpm lint         # ESLint
```

Перед комітом:

```bash
pnpm lint
pnpm exec tsc -b --noEmit   # окремого скрипту typecheck немає, tsc уже частина pnpm build
```

Для роботи потрібен піднятий бекенд — без нього список джоб порожній, а індикатор
з'єднання лишається `closed`.

### Змінні середовища

Скопіюй `.env.example` у `.env` і за потреби зміни адресу.

| Змінна         | Призначення                                                                         |
|----------------|-------------------------------------------------------------------------------------|
| `VITE_API_URL` | Базовий URL бекенду; звідси ж виводиться WS-адреса. Дефолт `http://localhost:3000`. |
| `VITE_GOOGLE_CLIENT_ID` | OAuth Web client ID з Google Cloud Console (той самий, що `GOOGLE_CLIENT_ID` на бекенді). Origin фронтенду має бути в «Authorised JavaScript origins». Без нього екран входу покаже підказку. |

Бекенд пускає рівно один origin — той, що заданий у його `CORS_ORIGIN`
(дефолт `http://localhost:5173`). Якщо dev-сервер піднявся на іншому порті,
треба змінити `CORS_ORIGIN`, інакше не працюватиме ні REST, ні WebSocket.