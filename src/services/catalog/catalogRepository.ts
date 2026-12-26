import type {
  Property,
  PropertyDraft,
  PropertyFilter,
  PropertyStatus,
} from '../../types/property';

/**
 * Единый контракт репозитория каталога.
 * Позволяет без переписывания UI переключиться с локальных данных
 * на backend + Telegram Bot API (добавление, редактирование, удаление,
 * загрузка фото, изменение цен, публикация).
 */
export interface ICatalogRepository {
  readonly mode: 'local' | 'telegram-api';
  list(filter?: Partial<PropertyFilter>): Promise<Property[]>;
  getById(id: string): Promise<Property | null>;
  create(draft: PropertyDraft): Promise<Property>;
  update(id: string, patch: Partial<PropertyDraft>): Promise<Property>;
  delete(id: string): Promise<void>;
  updatePrice(id: string, price: number, priceLabel?: string): Promise<Property>;
  addPhotos(id: string, photoUrls: string[]): Promise<Property>;
  setStatus(id: string, status: PropertyStatus): Promise<Property>;
}

export function formatPriceLabel(price: number, dealType: Property['dealType']): string {
  const formatted = new Intl.NumberFormat('ru-RU').format(Math.round(price));
  return dealType === 'rent' ? `${formatted} ₽ / мес` : `${formatted} ₽`;
}

export function applyPropertyFilter(
  items: Property[],
  filter?: Partial<PropertyFilter>,
  includeUnpublished = false
): Property[] {
  let result = includeUnpublished
    ? [...items]
    : items.filter((item) => item.status === 'published');

  if (!filter) return result;

  if (filter.city && filter.city !== 'all') {
    result = result.filter((item) => item.city === filter.city);
  }

  if (filter.category && filter.category !== 'all') {
    if (filter.category === 'rent') {
      result = result.filter((item) => item.dealType === 'rent');
    } else {
      result = result.filter(
        (item) => item.propertyType === filter.category && item.dealType === 'sale'
      );
    }
  }

  if (filter.priceRange && filter.priceRange !== 'all') {
    result = result.filter((item) => {
      // Аренда считается в руб/мес — при активном ценовом диапазоне продажи
      // показываем аренду только при 'under-6' или 'all'
      if (item.dealType === 'rent') {
        return filter.priceRange === 'under-6';
      }
      if (filter.priceRange === 'under-6') return item.price < 6_000_000;
      if (filter.priceRange === '6-12') {
        return item.price >= 6_000_000 && item.price <= 12_000_000;
      }
      if (filter.priceRange === 'over-12') return item.price > 12_000_000;
      return true;
    });
  }

  switch (filter.sortBy) {
    case 'price-asc':
      result.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      result.sort((a, b) => b.price - a.price);
      break;
    case 'area-desc':
      result.sort((a, b) => b.area - a.area);
      break;
    default:
      result.sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      break;
  }

  return result;
}
