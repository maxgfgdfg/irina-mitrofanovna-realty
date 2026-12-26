import { INITIAL_PROPERTIES } from '../../data/properties';
import type {
  Property,
  PropertyDraft,
  PropertyFilter,
  PropertyStatus,
} from '../../types/property';
import {
  applyPropertyFilter,
  formatPriceLabel,
  type ICatalogRepository,
} from './catalogRepository';

const STORAGE_KEY = 'realtor_catalog_v1';

function readStoredCatalog(): Property[] {
  if (typeof window === 'undefined') return INITIAL_PROPERTIES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PROPERTIES));
      return INITIAL_PROPERTIES;
    }
    const parsed = JSON.parse(raw) as Property[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_PROPERTIES;
    }
    return parsed;
  } catch {
    return INITIAL_PROPERTIES;
  }
}

function writeStoredCatalog(items: Property[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Безопасное игнорирование при переполнении localStorage / приватном режиме
  }
}

/**
 * Локальная реализация каталога для первого этапа (без backend).
 * Поддерживает полный CRUD для проверки будущей логики Telegram-бота.
 */
export class LocalCatalogAdapter implements ICatalogRepository {
  readonly mode = 'local' as const;

  async list(filter?: Partial<PropertyFilter>): Promise<Property[]> {
    const items = readStoredCatalog();
    return applyPropertyFilter(items, filter);
  }

  async getById(id: string): Promise<Property | null> {
    const items = readStoredCatalog();
    return items.find((item) => item.id === id) ?? null;
  }

  async create(draft: PropertyDraft): Promise<Property> {
    const items = readStoredCatalog();
    const newProperty: Property = {
      ...draft,
      id: `prop-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      priceLabel: draft.priceLabel ?? formatPriceLabel(draft.price, draft.dealType),
      updatedAt: new Date().toISOString(),
    };
    const next = [newProperty, ...items];
    writeStoredCatalog(next);
    return newProperty;
  }

  async update(id: string, patch: Partial<PropertyDraft>): Promise<Property> {
    const items = readStoredCatalog();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new Error(`Объект "${id}" не найден`);
    }
    const current = items[index];
    const nextPrice = patch.price ?? current.price;
    const nextDealType = patch.dealType ?? current.dealType;
    const updated: Property = {
      ...current,
      ...patch,
      price: nextPrice,
      dealType: nextDealType,
      priceLabel: patch.priceLabel ?? formatPriceLabel(nextPrice, nextDealType),
      updatedAt: new Date().toISOString(),
    };
    const next = [...items];
    next[index] = updated;
    writeStoredCatalog(next);
    return updated;
  }

  async delete(id: string): Promise<void> {
    const items = readStoredCatalog();
    writeStoredCatalog(items.filter((item) => item.id !== id));
  }

  async updatePrice(
    id: string,
    price: number,
    priceLabel?: string
  ): Promise<Property> {
    return this.update(id, { price, priceLabel });
  }

  async addPhotos(id: string, photoUrls: string[]): Promise<Property> {
    const current = await this.getById(id);
    if (!current) {
      throw new Error(`Объект "${id}" не найден`);
    }
    const merged = Array.from(new Set([...current.images, ...photoUrls]));
    return this.update(id, { images: merged });
  }

  async setStatus(id: string, status: PropertyStatus): Promise<Property> {
    return this.update(id, { status });
  }
}
