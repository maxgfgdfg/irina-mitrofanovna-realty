# Подключение Telegram-бота и Mini App редактора

Сайт уже размещён на GitHub Pages и включает встроенное **Telegram Mini App** по адресу:

```
https://maxgfgdfg.github.io/irina-mitrofanovna-realty/#tg-app
```

Внутри Mini App можно:
- менять **главное фото (Hero)** и **портрет риелтора**;
- редактировать **тексты первого экрана**, блока «Обо мне» и контакты;
- добавлять, редактировать и удалять **объекты каталога** (фото, название, описание, цена, город, комнаты, площадь, статус).

## Вариант А — Без сервера (рекомендуется, 2 минуты)

1. Откройте `@BotFather` в Telegram и создайте бота командой `/newbot`.
2. Выберите своего бота: `/mybots` → ваш бот → **Bot Settings** → **Menu Button** → **Configure menu button**.
3. Отправьте ссылку:
   ```
   https://maxgfgdfg.github.io/irina-mitrofanovna-realty/#tg-app
   ```
   и название кнопки: `Редактор сайта`.
4. (Опционально) Создайте короткую ссылку на Mini App через `/newapp` с тем же URL.

Теперь при открытии бота в Telegram внизу слева появится кнопка **«Редактор сайта»**, которая откроет визуальный редактор.

## Вариант Б — Скрипт бота (`bot/bot.mjs`)

Если нужно, чтобы бот отвечал на `/start` кнопкой «Открыть редактор сайта» и ограничивал доступ по `ADMIN_TELEGRAM_ID`:

```powershell
$env:TELEGRAM_BOT_TOKEN="ВАШ_ТОКЕН_ОТ_BOTFATHER"
$env:ADMIN_TELEGRAM_ID="ВАШ_TELEGRAM_USER_ID"
node bot/bot.mjs
```

## Как включить сохранение правок на живой сайт для всех

1. Создайте токен на GitHub: **Settings → Developer settings → Personal access tokens → Fine-grained tokens**.
2. Выберите доступ только к репозиторию `irina-mitrofanovna-realty` с правом **Contents: Read and write**.
3. Откройте Mini App → вкладка **«Публикация»** → вставьте токен и нажмите **«Опубликовать изменения на сайт»**.

Токен хранится только в вашем **Telegram CloudStorage** (не в коде сайта). Новые фотографии загружаются в `public/images/uploads/`, описания обновляются в `public/data/site-content.json`, и сайт автоматически подтягивает свежую версию с GitHub.
