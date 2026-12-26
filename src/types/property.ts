export type City = 'Казань' | 'Зеленодольск' | 'Волжск';

export type PropertyType = 'apartment' | 'house' | 'commercial';

export type DealType = 'sale' | 'rent';

export type PropertyStatus = 'published' | 'draft' | 'archived';

export interface Property {
  id: string;
  title: string;
  subtitle: string;
  city: City;
  district: string;
  address: string;
  price: number;
  /** Форматированная подпись, например "14 800 000 ₽" или "65 000 ₽ / мес" */
  priceLabel: string;
  dealType: DealType;
  propertyType: PropertyType;
  rooms: number;
  area: number;
  floor?: string;
  plotArea?: number;
  images: string[];
  features: string[];
  description: string;
  badge?: string;
  status: PropertyStatus;
  updatedAt: string;
  /** Идентификатор сообщения/поста Telegram-бота для синхронизации */
  telegramMessageId?: number;
}

export type PriceRangeKey = 'all' | 'under-6' | '6-12' | 'over-12';

export interface PropertyFilter {
  city: 'all' | City;
  category: 'all' | 'apartment' | 'house' | 'rent';
  priceRange: PriceRangeKey;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'area-desc';
}

export interface PropertyDraft
  extends Omit<Property, 'id' | 'updatedAt' | 'priceLabel'> {
  priceLabel?: string;
}

export type ServiceOption =
  | 'Покупка недвижимости'
  | 'Продажа недвижимости'
  | 'Аренда недвижимости'
  | 'Консультация по недвижимости'
  | 'Подбор объекта под запрос';

export interface InquiryPayload {
  id: string;
  name: string;
  contact: string;
  city: City;
  service: ServiceOption;
  propertyTitle?: string;
  message: string;
  createdAt: string;
}

export interface InquiryContext {
  service?: ServiceOption;
  propertyTitle?: string;
  city?: City;
  note?: string;
  requestId: number;
}

export interface SiteProfile {
  name: string;
  role: string;
  heroTitle: string;
  heroAccent: string;
  heroTitleEnd: string;
  heroSubtitle: string;
  heroImage: string;
  aboutPortrait: string;
  aboutParagraph1: string;
  aboutParagraph2: string;
  phoneDisplay: string;
  phoneRaw: string;
  telegramUsername: string;
  workingHours: string;
  responseTime: string;
}

export interface SiteContent {
  version: number;
  updatedAt: string;
  profile: SiteProfile;
  properties: Property[];
}

export interface GitHubSyncConfig {
  owner: string;
  repo: string;
  branch: string;
  token: string;
}

