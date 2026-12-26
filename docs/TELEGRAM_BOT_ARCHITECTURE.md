# Архитектура интеграции каталога с Telegram-ботом

Сайт подготовлен к переходу от локальных демонстрационных данных к полноценной публикации и управлению объектами недвижимости через **Telegram-бота** и backend API без изменения интерфейса.

## 1. Текущая архитектура (Этап 1)

- `src/types/property.ts` — строгая модель данных `Property`, `PropertyDraft`, `PropertyFilter`, `PropertyStatus`.
- `src/services/catalog/catalogRepository.ts` — единый контракт `ICatalogRepository`.
- `src/services/catalog/localCatalogAdapter.ts` — локальное хранение (`localStorage`, ключ `realtor_catalog_v1`) с первичным наполнением из `src/data/properties.ts`.
- `src/services/catalog/telegramBotAdapter.ts` — готовый HTTP-адаптер для backend API + типизация событий `TelegramBotCatalogEvent`.
- `src/services/catalog/index.ts` — точка переключения:
  - Если переменная `VITE_CATALOG_API_URL` не задана — используется `LocalCatalogAdapter`.
  - Если задана `VITE_CATALOG_API_URL=https://api.example.com` — автоматически активируется `TelegramBotApiAdapter`.

## 2. Будущая схема работы с Telegram Bot API (Этап 2)

```
Риелтор в Telegram -> Telegram Bot (Webhook) -> Backend API -> БД + S3/Object Storage
                                                      |
                                             REST API (/api/v1/properties)
                                                      |
                                             React-сайт (TelegramBotApiAdapter)
```

### Поддерживаемые команды бота

| Команда / действие | Метод API | Метод репозитория |
| --- | --- | --- |
| `/add` — добавить объект | `POST /api/v1/properties` | `create(draft)` |
| `/edit <id>` — изменить описание/параметры | `PATCH /api/v1/properties/:id` | `update(id, patch)` |
| `/price <id> <сумма>` — изменить цену | `PATCH /api/v1/properties/:id/price` | `updatePrice(id, price)` |
| `/photos <id>` + медиагруппа — загрузить фото | `POST /api/v1/properties/:id/photos` | `addPhotos(id, photoUrls)` |
| `/publish <id>` / `/hide <id>` — статус публикации | `PATCH /api/v1/properties/:id/publish` | `setStatus(id, status)` |
| `/delete <id>` — удалить объект | `DELETE /api/v1/properties/:id` | `delete(id)` |

## 3. Безопасность при подключении

1. Ограничить доступ к боту белым списком `actorTelegramId` (только Ирина Митрофановна / доверенные администраторы).
2. Хранить `BOT_TOKEN` и ключи хранилища фотографий исключительно на backend (никогда не помещать в `VITE_*` переменные фронтенда).
3. Проверять заголовок `X-Telegram-Bot-Api-Secret-Token` на эндпоинте webhook.
4. Загружать оригиналы фото из `getFile` в постоянное хранилище (S3 / Cloudflare R2), а в `Property.images` сохранять публичные HTTPS URL — ссылки Telegram на файлы живут ограниченное время.
