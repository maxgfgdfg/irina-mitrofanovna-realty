import type { City } from '../types/property';

export interface RealtorConfig {
  readonly name: string;
  readonly shortName: string;
  readonly monogram: string;
  readonly role: string;
  readonly tagline: string;
  readonly cities: readonly City[];
  readonly phoneDisplay: string;
  readonly phoneRaw: string;
  readonly phonePlaceholderNote: string;
  readonly telegramHandle: string;
  readonly telegramUsername: string;
  readonly telegramPlaceholderNote: string;
  readonly workingHours: string;
  readonly responseTime: string;
}

/**
 * Централизованный конфиг данных риелтора.
 * Для замены временных контактов [ДОБАВИТЬ] достаточно отредактировать поля ниже.
 */
export const REALTOR_CONFIG: RealtorConfig = {
  name: 'Ирина Митрофановна',
  shortName: 'И. Митрофановна',
  monogram: 'ИМ',
  role: 'Частный риелтор',
  tagline: 'Казань · Зеленодольск · Волжск',
  cities: ['Зеленодольск', 'Казань', 'Волжск'],

  // [ДОБАВИТЬ] — замените на реальный номер телефона
  phoneDisplay: '+7 (___) ___-__-__',
  phoneRaw: '', // например: '+79001234567'
  phonePlaceholderNote: 'Телефон: [ДОБАВИТЬ] — укажите номер в src/config/realtor.ts',

  // [ДОБАВИТЬ] — замените на реальный username Telegram (без или с @)
  telegramHandle: '[ДОБАВИТЬ]',
  telegramUsername: '', // например: 'irina_mitrofanovna'
  telegramPlaceholderNote:
    'Telegram: [ДОБАВИТЬ] — укажите username в src/config/realtor.ts',

  workingHours: 'Ежедневно, 09:00 — 20:00 (МСК)',
  responseTime: 'Отвечаю лично в течение 15–30 минут',
};

export function buildTelegramUrl(prefillText?: string): string {
  const username = REALTOR_CONFIG.telegramUsername.replace(/^@/, '').trim();
  if (!username) {
    // Аккуратная рабочая ссылка на секцию контактов/инструкцию, пока username не заполнен
    return '#contacts';
  }
  const base = `https://t.me/${username}`;
  if (!prefillText) return base;
  return `${base}?text=${encodeURIComponent(prefillText)}`;
}

export function isTelegramConfigured(): boolean {
  return Boolean(REALTOR_CONFIG.telegramUsername.replace(/^@/, '').trim());
}

export function isPhoneConfigured(): boolean {
  return Boolean(REALTOR_CONFIG.phoneRaw.trim());
}
