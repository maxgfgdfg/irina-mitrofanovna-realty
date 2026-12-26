/**
 * Лёгкий Telegram-бот (без сторонних зависимостей, Node.js 18+).
 * Добавляет кнопку меню и отправляет ссылку на Telegram Mini App редактор сайта.
 *
 * Запуск:
 *   TELEGRAM_BOT_TOKEN=123456:ABC... MINI_APP_URL=https://maxgfgdfg.github.io/irina-mitrofanovna-realty/#tg-app node bot/bot.mjs
 *
 * Опционально ограничьте доступ только для своего Telegram ID:
 *   ADMIN_TELEGRAM_ID=123456789
 */

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const MINI_APP_URL =
  process.env.MINI_APP_URL ||
  'https://maxgfgdfg.github.io/irina-mitrofanovna-realty/#tg-app';
const ADMIN_ID = process.env.ADMIN_TELEGRAM_ID
  ? Number(process.env.ADMIN_TELEGRAM_ID)
  : null;

if (!TOKEN) {
  console.error('Ошибка: задайте переменную окружения TELEGRAM_BOT_TOKEN');
  process.exit(1);
}

const API = `https://api.telegram.org/bot${TOKEN}`;

async function tg(method, body = {}) {
  const res = await fetch(`${API}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!data.ok) {
    throw new Error(`Telegram API ${method}: ${data.description || res.status}`);
  }
  return data.result;
}

async function configureMenuButton() {
  await tg('setChatMenuButton', {
    menu_button: {
      type: 'web_app',
      text: 'Редактор сайта',
      web_app: { url: MINI_APP_URL },
    },
  });
  console.log('Кнопка меню Telegram Mini App настроена:', MINI_APP_URL);
}

async function handleMessage(msg) {
  const chatId = msg.chat?.id;
  const userId = msg.from?.id;
  if (!chatId) return;

  if (ADMIN_ID && userId !== ADMIN_ID) {
    await tg('sendMessage', {
      chat_id: chatId,
      text: 'Этот редактор доступен только владельцу сайта.',
    });
    return;
  }

  await tg('sendMessage', {
    chat_id: chatId,
    text:
      'Панель управления сайтом Ирины Митрофановны.\n\n' +
      'Нажмите кнопку ниже, чтобы менять фотографии, цены, тексты и объекты недвижимости прямо внутри Telegram:',
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: 'Открыть редактор сайта',
            web_app: { url: MINI_APP_URL },
          },
        ],
      ],
    },
  });
}

let offset = 0;

async function poll() {
  try {
    const updates = await tg('getUpdates', {
      offset,
      timeout: 25,
      allowed_updates: ['message'],
    });
    for (const update of updates) {
      offset = update.update_id + 1;
      if (update.message) {
        await handleMessage(update.message);
      }
    }
  } catch (err) {
    console.error('Ошибка polling:', err.message);
    await new Promise((r) => setTimeout(r, 3000));
  }
  setImmediate(poll);
}

configureMenuButton()
  .then(() => {
    console.log('Бот запущен. Ожидаю команду /start...');
    poll();
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
