# Реальная архитектура и паспорт системы PULSE

> **Статус документа:** Актуальный единый источник правды (Single Source of Truth) о работающей системе PULSE.  
> **Дата актуализации:** 18 декабря 2026 г.  
> **Ограничение:** Не содержит конфиденциальных данных (токены бота, секретные ключи API и сырые строки `initData` исключены).

---

## 1. Сквозной путь Mini App

```
Telegram WebApp Client (iOS / Android / Desktop)
   │
   ▼
1. GitHub Pages (Фронтенд)
   https://glockxjl.github.io/pulse-finance-mini-app/
   (index.html, styles.css, app.js)
   │
   │  HTTPS POST с заголовком X-Telegram-Init-Data
   ▼
2. Cloudflare Worker (Backend API)
   https://pulse-api.dragonfantom2007.workers.dev
   (cloudflare-worker/src/index.js)
   │
   │  SQL-привязка env.DB
   ▼
3. Cloudflare D1 Database (Хранилище)
   pulse_finance_test_db (UUID: 63c29556-1d7e-40d1-9e2d-5f2f76ad69b9)
   Таблица: transactions
```

### Где проверяется доступ
- **Место проверки:** Cloudflare Worker (`cloudflare-worker/src/index.js`, функция `verifyTelegramInitData`).
- **Алгоритм:** Строгая криптографическая проверка подписи Web Crypto HMAC-SHA256:
  1. Вычисляется производный ключ: `HMAC-SHA256("WebAppData", env.TELEGRAM_BOT_TOKEN)`.
  2. Формируется строка проверки из параметров `initData` (за исключением поля `hash`), отсортированных по алфавиту в формате `key=value\n`.
  3. Сравнивается вычисленный HMAC-хэш с переданным в параметре `hash`.
  4. Проверяется срок жизни подписи: параметр `auth_date` не должен быть старше 24 часов (защита от атак повторного воспроизведения).
  5. Проверяется идентификатор владельца: `user.id === 1604405483` (`ALLOWED_OWNER_ID`). Запросы от посторонних аккаунтов отклоняются.
- При отсутствии или невалидности заголовка Worker возвращает `HTTP 403 Forbidden`.

### Где хранятся операции
- **База данных:** Cloudflare D1 `pulse_finance_test_db` (серверный регистр EEUR/FRA).
- **Основная рабочая таблица:** `transactions`.
  - Поля: `id` (INTEGER PK), `date` (TEXT, YYYY-MM-DD), `type` (TEXT: `income`/`expense`), `amount` (REAL), `category` (TEXT), `description` (TEXT), `externalId` (TEXT UNIQUE), `userId` (TEXT), `createdAt` (DATETIME).
- **Архивная таблица:** `expenses` (сохранена для совместимости из ранней версии, 3 записи). Все новые операции Mini App и Shortcuts записываются исключительно в `transactions`.

---

## 2. Маршрутизация сообщений текстового бота и связь с n8n

| Параметр | Фактическое состояние |
|---|---|
| **Маршруты бота в Cloudflare Worker** | **Отключены.** Маршруты `/telegram-webhook` и `/webhook/telegram` возвращают аппаратный `HTTP 404` (`Route disabled`), не читают и не пишут в D1. |
| **Управление кнопкой меню (`/admin/menu-button`)** | **Удалено.** Небезопасный вызов Telegram API из Worker устранён. Меню настраивается штатно через `@BotFather`. |
| **Связь с n8n Cloud** | **Не подтверждено (не проверено в реальном времени).** Исторически бот работал через n8n Cloud (`glockxjl.app.n8n.cloud`, workflow `My workflow`, ID `FxaYM9ga22Ug5gQR`, таблица `Expenses`). Переключение боевого webhook на Worker было отменено, поэтому предположительно бот остаётся привязан к n8n, однако точный адрес из `getWebhookInfo` в рамках текущей проверки не запрашивался, чтобы не компрометировать токен. |

---

## 3. Разделение данных: Устройство (localStorage) vs База (D1)

### Хранится только на устройстве (`localStorage` браузера):
1. **Режим приватности:** `finance_mini_app_privacy_v1` (скрывать или показывать суммы).
2. **Лимиты по категориям:** `finance_mini_app_cat_limits_v1` (месячные лимиты расходов на экране разбора).
3. **Самообучающийся словарь мерчантов:** `finance_mini_app_learned_merchants_v1` (пользовательские сопоставления «продавец → категория»).
4. **Демо-данные (только для DEMO):** `finance_mini_app_demo_tx_v2`, `finance_mini_app_bills_v1`, `finance_mini_app_savings_goal_v1`, `finance_mini_app_demo_adjustments_v1`, `finance_mini_app_demo_cycle_savings_v1` — изолированы и не переносятся в LIVE.
5. **Локальный кэш LIVE (только для ускорения показа):** `finance_mini_app_live_tx_v1` (операции), `finance_mini_app_live_planner_v1` (планировщик) и `finance_mini_app_live_balance_v1` (последний агрегат баланса и сверок).
6. **Пользовательский URL API:** `finance_mini_app_api_url_v1` (ручное переопределение адреса API при отладке).

### Хранится на сервере в Cloudflare D1:
- **Операции:** таблица `transactions` (`id`, `date`, `type`, `amount`, `category`, `description`, `externalId`, `userId`, `createdAt`, `updatedAt`).
- **Сверки (корректировки) фактического баланса (отдельно от `transactions`):**
  - `balance_adjustments` (`id`, `userId`, `date`, `amount`, `deltaCents`, `targetBalanceCents`, `previousBalanceCents`, `cycleKey`, `externalId UNIQUE`, `createdAt`) — корректировки не попадают в доходы/расходы и аналитику категорий; поддерживается отмена последней сверки и идемпотентность по `externalId`.
- **Планировщик счетов и накоплений (синхронизируется между iPhone и компьютером):**
  - `planner_settings` (`userId`, `monthlySavingsGoal`, `updatedAt`) — единый ежемесячный план накоплений (`€0` отключает план).
  - `cycle_savings_state` (`userId`, `cycleKey`, `savingsExcluded`, `updatedAt`) — отметка на конкретный зарплатный цикл (`YYYY-MM-07`), что накопления уже исключены из доступного остатка и не должны вычитаться повторно.
  - `recurring_bills` (`id`, `userId`, `name`, `amount`, `dayOfMonth`, `enabled`, `createdAt`, `updatedAt`) — обязательные ежемесячные счета.
  - `bill_payments` (`id`, `userId`, `billId`, `yearMonth`, `paidAt`) — отметки «оплачено» по месяцам (`YYYY-MM`); это статус планирования, он не создаёт расходов в `transactions`.
- Поддерживаемые действия Mini App API (`POST /`):
  - `list`, `create`, `update`, `delete`, `bulk_import` — операции журнала (при `list` общий баланс считается SQL-агрегацией в целых центах по **всем** строкам D1, независимо от лимита 500 строк журнала).
  - `balance_reconcile`, `balance_reconcile_undo`, `cycle_savings_set` — сверка баланса, отмена последней сверки и статус накоплений цикла.
  - `planner_get`, `savings_goal_set`, `bill_create`, `bill_update`, `bill_delete`, `bill_payment_set` — планировщик обязательных счетов и накоплений.

> [!NOTE]
> **Честный статус связи и локального кэша:**  
> В режиме работы с API операция считается созданной, изменённой или удалённой **только после подтверждения Worker**.  
> Индикатор статуса в шапке (`#modeBadgeText`) и баннер уведомлений (`#syncStatusNotice`) различают 5 состояний:
> 1. `DEMO` — автономный демо-режим без обращений к серверу.
> 2. `Подключение…` — идёт первичный запрос к D1; если показан локальный кэш, выводится плашка «Пока отображается сохранённая на устройстве копия».
> 3. `Синхр. HH:MM` (зелёная точка) — подтверждён успешный ответ от Cloudflare Worker + D1.
> 4. `Нет связи • кэш` / `Нет связи` (красная точка) — ошибка сети или API; сохранённый список не стирается, но явно помечается как сохранённая копия, которая может быть устаревшей.
> 5. `Нужен вход TG` — задан URL API, но приложение открыто вне Telegram (отсутствует `initData`).

### Правила расчёта финансовых показателей:
- **Зарплатный цикл (`Europe/Vilnius`):** зарплата приходит 7-го числа; финансовый цикл длится с 7-го числа по 6-е число следующего месяца включительно. Зарплата автоматически не начисляется (учитывается только при фактическом добавлении дохода). При смене месяца остаток денег не обнуляется.
- **Главный показатель (баланс PULSE с корректировками):** считается в целых центах по **всем** строкам `transactions` + `balance_adjustments` в D1 (независимо от лимита 500 строк, возвращаемых для журнала). Показатель явно помечен как оценка по записям (не баланс банка Swedbank).
- **Календарная аналитика и фильтры периода (`7Д`, `МЕС`, `ВСЕ`, произвольные даты):** доходы, расходы и статистика категорий считаются строго по `transactions`; корректировки сверки их не искажают, а переключение фильтров не влияет на дневной бюджет.
- **Оценка «Можно сегодня» (`dailySafe`):**
  - `Доступно = баланс PULSE с корректировками − неоплаченные обязательные счета текущего цикла − резерв накоплений текущего цикла`.
  - `Можно сегодня = max(0, floor(Доступно / оставшиеся_дни_до_7_числа))` с округлением **вниз** до цента (сегодняшний день включается, день следующей зарплаты 7-е число исключается). При отрицательном остатке показывается `€0.00` и дефицит в панели `ⓘ`.
  - Включает активные неоплаченные счета текущего и следующего календарных месяцев, попадающие в цикл (7..31 стартового месяца и 1..6 следующего, включая просроченные неоплаченные счета цикла); отключённые и оплаченные счета исключены.
  - План накоплений резервируется один раз за цикл и может быть помечен флагом `savingsExcluded` (в том числе при сверке баланса), чтобы не вычитаться повторно.
  - Показатели автоматически пересчитываются после операций, изменений планировщика, сверки, открытия приложения и наступления нового дня (`Europe/Vilnius`).

---

## 4. Маршрут для iPhone Shortcuts (Apple Pay)

> [!NOTE]
> **Текущий статус:** Маршрут `/api/shortcut` полностью реализован на сервере Cloudflare Worker. Однако клиентский сценарий команды iPhone Shortcut в iOS на данный момент **отложен**, и сквозной боевой сценарий отправки оплат с iPhone **не принят**. В Mini App сохранена локальная симуляция.

- **Эндпоинт:** `POST https://pulse-api.dragonfantom2007.workers.dev/api/shortcut` (или `/shortcut`).
- **Авторизация:** Заголовок `X-Shortcut-Key` (сверяется с зашифрованным секретом `env.SHORTCUTS_API_KEY` в Cloudflare). Не требует Telegram `initData` и не использует небезопасный `testBypass`.
- **Защита данных на сервере:**
  - Валидация суммы: обязательна, число строго больше нуля (`> 0`).
  - Защита от дубликатов: по переданному `externalId`, либо автоматическая блокировка идентичных платежей (совпадение суммы, описания и даты) за последние 5 минут.
  - Автокатегоризация: применяется встроенный в Worker словарь литовских мерчантов (`autoCategorizeLT`).
  - Фиксация пользователя: операция принудительно привязывается к `userId = 1604405483`.
  - Изоляция таблиц: запись осуществляется строго в таблицу `transactions` (в архивную таблицу `expenses` не дублируется).

---

## 5. Схема компонентов

```mermaid
flowchart TD
    subgraph Client["Клиентский уровень"]
        iOS["iPhone Shortcuts (Apple Pay)"]
        TMA["Telegram Mini App (GitHub Pages)"]
        LS[("localStorage\n(Лимиты, Цели, Кэш,\nСловарь обучения)")]
        TMA <--> LS
    end

    subgraph Cloudflare["Cloudflare Edge Network"]
        Worker["Cloudflare Worker: pulse-api\n(src/index.js)"]
        AuthTG["Валидатор HMAC-SHA256\n(env.TELEGRAM_BOT_TOKEN)"]
        AuthSC["Валидатор API-Key\n(env.SHORTCUTS_API_KEY)"]
        D1[("Cloudflare D1 SQL\npulse_finance_test_db\n(Таблица: transactions)")]
        
        Worker --> AuthTG
        Worker --> AuthSC
        Worker --> D1
    end

    subgraph External["Внешние сервисы / Наследие"]
        TGBot["Telegram Bot (@financepulse_bot)"]
        N8N["n8n Cloud (glockxjl.app.n8n.cloud)\n[Статус привязки webhook: не подтверждён]"]
        BF["@BotFather (Menu Button Config)"]
    end

    TMA -- "POST / (X-Telegram-Init-Data)" --> Worker
    iOS -- "POST /api/shortcut (X-Shortcut-Key)" --> Worker
    BF -. "Открывает Mini App URL" .-> TMA
    TGBot -. "Сообщения чата (текст)" .-> N8N
```

---

## 6. Реестр актуальных адресов и идентификаторов

| Компонент | Адрес / Идентификатор | Назначение |
|---|---|---|
| **Фронтенд Mini App** | `https://glockxjl.github.io/pulse-finance-mini-app/` | Публичный хостинг приложения на GitHub Pages |
| **Репозиторий GitHub** | `https://github.com/glockxjl/pulse-finance-mini-app` | Исходный код фронтенда и Worker |
| **Cloudflare Worker API** | `https://pulse-api.dragonfantom2007.workers.dev` | Серверный бэкенд (Mini App API + Shortcuts) |
| **Cloudflare D1 База** | `pulse_finance_test_db` (`63c29556-1d7e-40d1-9e2d-5f2f76ad69b9`) | Серверная база данных SQLite в Cloudflare |
| **Основная таблица D1** | `transactions` | Единый журнал доходов и расходов |
| **Telegram Bot** | `@financepulse_bot` | Чат-бот и точка запуска Mini App |
| **ID владельца в Telegram** | `1604405483` | Единственный разрешённый пользователь API (`ALLOWED_OWNER_ID`) |

---

## 7. Список ещё не подтверждённых зависимостей

1. **Текущий адрес Webhook у Telegram-бота:**  
   Точный URL, куда Telegram сейчас доставляет текстовые сообщения чата `@financepulse_bot`, достоверно **не подтверждён** в реальном времени (не опрашивался через `getWebhookInfo`). Требуется отдельная проверка без компрометации токена, если потребуется переносить текстовый бот на Cloudflare Worker.
2. **Работоспособность n8n Cloud:**  
   Состояние воркфлоу `My workflow` (`FxaYM9ga22Ug5gQR`) и таблицы `Expenses` в n8n Cloud в рамках текущей сессии не верифицировалось, так как весь контур Mini App уже полностью переведён на Cloudflare Workers + D1.
3. **Статус синхронизации локальных настроек:**  
   Обязательные счета, отметки оплаты, план накоплений, флаг исключения накоплений цикла и сверки баланса синхронизируются через Cloudflare D1. Локальными на устройстве (`localStorage`) остаются только режим приватности, месячные лимиты категорий на экране разбора и самообучающийся словарь мерчантов.
