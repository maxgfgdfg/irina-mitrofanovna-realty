import type {
  Property,
  PropertyDraft,
  PropertyFilter,
  PropertyStatus,
} from '../../types/property';
import { applyPropertyFilter, type ICatalogRepository } from './catalogRepository';

/**
 * События вебхука Telegram-бота для будущей серверной синхронизации.
 */
export interface TelegramBotCatalogEvent {
  action:
    | 'create_property'
    | 'update_property'
    | 'delete_property'
    | 'add_photos'
    | 'update_price'
    | 'publish_property';
  telegramMessageId: number;
  actorTelegramId: number;
  propertyId?: string;
  payload?: Partial<PropertyDraft> & {
    photoUrls?: string[];
    price?: number;
    status?: PropertyStatus;
  };
  timestamp: string;
}

/**
 * Готовый адаптер для подключения backend + Telegram Bot API.
 * Активируется автоматически при задании переменной окружения VITE_CATALOG_API_URL.
 */
export class TelegramBotApiAdapter implements ICatalogRepository {
  readonly mode = 'telegram-api' as const;
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      ...init,
    });
    if (!response.ok) {
      throw new Error(`Catalog API error (${response.status}): ${response.statusText}`);
    }
    if (response.status === 204) {
      return undefined as T;
    }
    return (await response.json()) as T;
  }

  async list(filter?: Partial<PropertyFilter>): Promise<Property[]> {
    const query = new URLSearchParams();
    if (filter?.city && filter.city !== 'all') query.set('city', filter.city);
    if (filter?.category && filter.category !== 'all') {
      query.set('category', filter.category);
    }
    if (filter?.priceRange && filter.priceRange !== 'all') {
      query.set('priceRange', filter.priceRange);
    }
    if (filter?.sortBy) query.set('sortBy', filter.sortBy);

    const qs = query.toString();
    const items = await this.request<Property[]>(
      `/api/v1/properties${qs ? `?${qs}` : ''}`
    );
    return applyPropertyFilter(items, filter);
  }

  async getById(id: string): Promise<Property | null> {
    return this.request<Property | null>(`/api/v1/properties/${encodeURIComponent(id)}`);
  }

  async create(draft: PropertyDraft): Promise<Property> {
    return this.request<Property>('/api/v1/properties', {
      method: 'POST',
      body: JSON.stringify(draft),
    });
  }

  async update(id: string, patch: Partial<PropertyDraft>): Promise<Property> {
    return this.request<Property>(`/api/v1/properties/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  }

  async delete(id: string): Promise<void> {
    await this.request<void>(`/api/v1/properties/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  }

  async updatePrice(
    id: string,
    price: number,
    priceLabel?: string
  ): Promise<Property> {
    return this.request<Property>(
      `/api/v1/properties/${encodeURIComponent(id)}/price`,
      {
        method: 'PATCH',
        body: JSON.stringify({ price, priceLabel }),
      }
    );
  }

  async addPhotos(id: string, photoUrls: string[]): Promise<Property> {
    return this.request<Property>(
      `/api/v1/properties/${encodeURIComponent(id)}/photos`,
      {
        method: 'POST',
        body: JSON.stringify({ photoUrls }),
      }
    );
  }

  async setStatus(id: string, status: PropertyStatus): Promise<Property> {
    return this.request<Property>(
      `/api/v1/properties/${encodeURIComponent(id)}/publish`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }
    );
  }
}
