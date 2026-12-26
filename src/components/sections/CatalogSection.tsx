import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BedDouble,
  Maximize2,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  City,
  PriceRangeKey,
  Property,
  PropertyFilter,
} from '../../types/property';
import { applyPropertyFilter } from '../../services/catalog/catalogRepository';
import { resolveAssetUrl } from '../../utils/assets';
import {
  EASE_OUT_EXPO,
  Reveal,
  SPRING_CRISP,
  TiltCard,
} from '../ui/MotionPrimitives';
import { PropertyModal } from '../catalog/PropertyModal';

const CITY_TABS: Array<{ value: 'all' | City; label: string }> = [
  { value: 'all', label: 'Все города' },
  { value: 'Казань', label: 'Казань' },
  { value: 'Зеленодольск', label: 'Зеленодольск' },
  { value: 'Волжск', label: 'Волжск' },
];

const CATEGORY_OPTIONS: Array<{
  value: PropertyFilter['category'];
  label: string;
}> = [
  { value: 'all', label: 'Любой тип' },
  { value: 'apartment', label: 'Квартиры' },
  { value: 'house', label: 'Дома и коттеджи' },
  { value: 'rent', label: 'Аренда' },
];

const PRICE_OPTIONS: Array<{ value: PriceRangeKey; label: string }> = [
  { value: 'all', label: 'Любая стоимость' },
  { value: 'under-6', label: 'До 6 млн ₽' },
  { value: '6-12', label: '6 — 12 млн ₽' },
  { value: 'over-12', label: 'От 12 млн ₽' },
];

const INITIAL_FILTER: PropertyFilter = {
  city: 'all',
  category: 'all',
  priceRange: 'all',
  sortBy: 'featured',
};

interface CatalogSectionProps {
  properties: Property[];
  loading?: boolean;
  telegramUsername?: string;
  onRequestViewing: (property: Property) => void;
  onRequestCustomSearch: (city?: City) => void;
}

export function CatalogSection({
  properties: sourceProperties,
  loading = false,
  telegramUsername = '',
  onRequestViewing,
  onRequestCustomSearch,
}: CatalogSectionProps) {
  const [filter, setFilter] = useState<PropertyFilter>(INITIAL_FILTER);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  const properties = useMemo(
    () => applyPropertyFilter(sourceProperties, filter),
    [sourceProperties, filter]
  );

  const hasActiveFilters =
    filter.city !== 'all' ||
    filter.category !== 'all' ||
    filter.priceRange !== 'all';

  const countLabel = useMemo(() => {
    const n = properties.length;
    if (n % 10 === 1 && n % 100 !== 11) return `${n} объект`;
    if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) {
      return `${n} объекта`;
    }
    return `${n} объектов`;
  }, [properties.length]);

  const handleReset = () => setFilter(INITIAL_FILTER);

  return (
    <section
      id="catalog"
      className="relative bg-[#F6F3EE] py-20 text-[#16181A] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        {/* Заголовок секции */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal className="max-w-[660px]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9B7448]">
              Каталог недвижимости
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.75rem)] font-medium leading-[1.05]">
              Актуальная подборка <span className="italic text-[#7A5B37]">объектов</span>
            </h2>
          </Reveal>
          <Reveal delay={0.06} className="max-w-[400px] text-sm leading-[1.68] text-[#555960]">
            Демонстрационные предложения с фильтрацией по городу, стоимости и формату сделки. Каталог спроектирован под прямое обновление через Telegram-бота.
          </Reveal>
        </div>

        {/* Панель фильтров */}
        <Reveal
          delay={0.1}
          className="mt-10 border border-[#16181A]/10 bg-[#FDFBF7] p-4 shadow-[0_12px_40px_-28px_rgba(17,19,22,0.18)] sm:p-5"
        >
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            {/* Табы городов с shared layoutId */}
            <div
              className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0"
              role="tablist"
              aria-label="Фильтр по городу"
            >
              {CITY_TABS.map((tab) => {
                const isActive = filter.city === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() =>
                      setFilter((prev) => ({ ...prev, city: tab.value }))
                    }
                    className={`relative min-h-[42px] shrink-0 cursor-pointer rounded-full px-4.5 text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'text-[#F5F2EC]'
                        : 'text-[#4E5259] hover:text-[#16181A]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="catalog-city-pill"
                        transition={SPRING_CRISP}
                        className="absolute inset-0 rounded-full bg-[#111316]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Селекты типа и стоимости */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 text-xs text-[#6E675C] sm:hidden">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Тип и стоимость
              </div>

              <label className="sr-only" htmlFor="catalog-category">
                Тип недвижимости
              </label>
              <select
                id="catalog-category"
                value={filter.category}
                onChange={(e) =>
                  setFilter((prev) => ({
                    ...prev,
                    category: e.target.value as PropertyFilter['category'],
                  }))
                }
                className="min-h-[42px] cursor-pointer rounded-full border border-[#16181A]/14 bg-[#F6F3EE] px-4 pr-9 text-[13px] font-medium text-[#16181A] transition-colors hover:border-[#B68D5E]"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <label className="sr-only" htmlFor="catalog-price">
                Стоимость
              </label>
              <select
                id="catalog-price"
                value={filter.priceRange}
                onChange={(e) =>
                  setFilter((prev) => ({
                    ...prev,
                    priceRange: e.target.value as PriceRangeKey,
                  }))
                }
                className="min-h-[42px] cursor-pointer rounded-full border border-[#16181A]/14 bg-[#F6F3EE] px-4 pr-9 text-[13px] font-medium text-[#16181A] transition-colors hover:border-[#B68D5E]"
              >
                {PRICE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#16181A]/8 pt-3.5 text-xs">
            <span className="font-medium tabular-nums text-[#555960]">
              Найдено: <strong className="text-[#16181A]">{countLabel}</strong>
            </span>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[#9B7448] transition-colors hover:text-[#16181A]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Сбросить фильтры
              </button>
            )}
          </div>
        </Reveal>

        {/* Сетка объектов */}
        <div className="mt-10 min-h-[320px]">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="overflow-hidden border border-[#16181A]/8 bg-[#FDFBF7]"
                >
                  <div className="aspect-[4/3] animate-pulse bg-[#ECE7DF]" />
                  <div className="space-y-3 p-6">
                    <div className="h-4 w-28 animate-pulse bg-[#ECE7DF]" />
                    <div className="h-6 w-3/4 animate-pulse bg-[#ECE7DF]" />
                    <div className="h-5 w-1/3 animate-pulse bg-[#ECE7DF]" />
                  </div>
                </div>
              ))}
            </div>
          ) : properties.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
              className="flex flex-col items-center justify-center border border-dashed border-[#16181A]/20 bg-[#FDFBF7] px-6 py-16 text-center"
            >
              <p className="font-display text-3xl text-[#16181A]">
                По заданным фильтрам пока нет объектов
              </p>
              <p className="mt-3 max-w-[460px] text-sm leading-[1.68] text-[#555960]">
                Многие предложения появляются в закрытой базе раньше публикации на сайте. Сбросьте фильтры или оставьте заявку на индивидуальный подбор.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[46px] cursor-pointer rounded-full border border-[#16181A]/18 px-6 text-sm font-medium text-[#16181A] transition-colors hover:border-[#B68D5E]"
                >
                  Показать все объекты
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onRequestCustomSearch(
                      filter.city === 'all' ? undefined : filter.city
                    )
                  }
                  className="min-h-[46px] cursor-pointer rounded-full bg-[#111316] px-6 text-sm font-semibold text-[#F5F2EC] transition-colors hover:bg-[#9B7448]"
                >
                  Индивидуальный подбор
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {properties.map((property) => (
                  <motion.div
                    layout
                    key={property.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
                  >
                    <TiltCard>
                      <article className="group flex h-full flex-col overflow-hidden border border-[#16181A]/10 bg-[#FDFBF7] transition-shadow duration-300 hover:shadow-[0_24px_60px_-32px_rgba(17,19,22,0.28)]">
                        {/* Фото */}
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECE7DF]">
                          <img
                            src={resolveAssetUrl(property.images[0])}
                            alt={property.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 to-transparent"
                          />
                          <div className="absolute left-3.5 top-3.5 flex flex-wrap items-center gap-2">
                            <span className="glass-dark inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium text-[#F5F2EC]">
                              <MapPin className="h-3 w-3 text-[#D8B68B]" strokeWidth={1.8} />
                              {property.city}
                            </span>
                            {property.badge && (
                              <span className="rounded-full bg-[#B68D5E] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#111316]">
                                {property.badge}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Контент карточки */}
                        <div className="flex flex-1 flex-col justify-between p-6">
                          <div>
                            <div className="flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.1em] text-[#7A7266]">
                              <span className="shrink-0 whitespace-nowrap">
                                {property.dealType === 'rent'
                                  ? 'Аренда'
                                  : property.propertyType === 'house'
                                    ? 'Коттедж / дом'
                                    : 'Квартира'}
                              </span>
                              <span className="truncate text-right" title={property.district}>
                                {property.district}
                              </span>
                            </div>

                            <h3 className="mt-2.5 font-display text-[26px] font-medium leading-[1.12] text-[#16181A]">
                              {property.title}
                            </h3>

                            <p className="mt-3 font-display text-[28px] font-medium tabular-nums text-[#16181A]">
                              {property.priceLabel}
                            </p>

                            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#16181A]/8 pt-4 text-[13px] text-[#4E5259]">
                              <span className="inline-flex items-center gap-1.5 tabular-nums">
                                <BedDouble
                                  className="h-4 w-4 text-[#9B7448]"
                                  strokeWidth={1.6}
                                />
                                {property.rooms} комн.
                              </span>
                              <span className="inline-flex items-center gap-1.5 tabular-nums">
                                <Maximize2
                                  className="h-3.5 w-3.5 text-[#9B7448]"
                                  strokeWidth={1.6}
                                />
                                {property.area} м²
                              </span>
                              {property.plotArea ? (
                                <span className="tabular-nums text-[#6E675C]">
                                  {property.plotArea} сот.
                                </span>
                              ) : property.floor ? (
                                <span className="tabular-nums text-[#6E675C]">
                                  {property.floor} эт.
                                </span>
                              ) : null}
                            </div>
                          </div>

                          <div className="mt-6">
                            <button
                              type="button"
                              onClick={() => setSelectedProperty(property)}
                              className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#16181A]/16 bg-transparent px-5 text-[13px] font-semibold text-[#16181A] transition-all duration-200 hover:border-[#111316] hover:bg-[#111316] hover:text-[#F5F2EC] active:scale-[0.98]"
                            >
                              Смотреть объект
                              <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
                            </button>
                          </div>
                        </div>
                      </article>
                    </TiltCard>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>

        {/* Баннер индивидуального подбора */}
        <Reveal delay={0.12} className="mt-12">
          <div className="flex flex-col items-start justify-between gap-6 border border-[#B68D5E]/30 bg-[#111316] px-6 py-7 text-[#F5F2EC] sm:px-9 lg:flex-row lg:items-center">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#D8B68B]">
                Подбор под ваши требования
              </p>
              <p className="mt-1.5 font-display text-2xl sm:text-3xl">
                Не нашли подходящий вариант в витрине?
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onRequestCustomSearch(
                  filter.city === 'all' ? undefined : filter.city
                )
              }
              className="inline-flex min-h-[48px] shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#B68D5E] px-7 text-sm font-semibold text-[#111316] transition-colors hover:bg-[#C9A57A]"
            >
              Запросить закрытую подборку
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>
        </Reveal>
      </div>

      {/* Модальное окно детального просмотра */}
      <PropertyModal
        property={selectedProperty}
        telegramUsername={telegramUsername}
        onClose={() => setSelectedProperty(null)}
        onRequestViewing={(prop) => {
          setSelectedProperty(null);
          onRequestViewing(prop);
        }}
      />
    </section>
  );
}
