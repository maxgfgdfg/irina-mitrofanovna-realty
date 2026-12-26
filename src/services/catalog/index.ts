import type { InquiryPayload } from '../../types/property';
import type { ICatalogRepository } from './catalogRepository';
import { LocalCatalogAdapter } from './localCatalogAdapter';
import { TelegramBotApiAdapter } from './telegramBotAdapter';

const apiBaseUrl = import.meta.env.VITE_CATALOG_API_URL as string | undefined;

export const catalogRepository: ICatalogRepository = apiBaseUrl
  ? new TelegramBotApiAdapter(apiBaseUrl)
  : new LocalCatalogAdapter();

const INQUIRIES_STORAGE_KEY = 'realtor_inquiries_v1';

export function getStoredInquiries(): InquiryPayload[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(INQUIRIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as InquiryPayload[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveInquiryLocally(inquiry: InquiryPayload): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getStoredInquiries();
    window.localStorage.setItem(
      INQUIRIES_STORAGE_KEY,
      JSON.stringify([inquiry, ...current].slice(0, 50))
    );
  } catch {
    // Безопасно пропускаем ошибки записи localStorage
  }
}
