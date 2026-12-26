import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Maximize2,
  MessageCircle,
  BedDouble,
  Layers,
  X,
  Check,
} from 'lucide-react';
import type { Property } from '../../types/property';
import { buildTelegramUrl, isTelegramConfigured } from '../../config/realtor';
import { EASE_OUT_EXPO } from '../ui/MotionPrimitives';

import { resolveAssetUrl } from '../../utils/assets';

interface PropertyModalProps {
  property: Property | null;
  telegramUsername?: string;
  onClose: () => void;
  onRequestViewing: (property: Property) => void;
}

export function PropertyModal({
  property,
  telegramUsername = '',
  onClose,
  onRequestViewing,
}: PropertyModalProps) {
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    setImageIndex(0);
  }, [property?.id]);

  useEffect(() => {
    if (!property) return;
    document.body.classList.add('modal-open');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', handleKey);
    };
  }, [property, onClose]);

  const images = property?.images ?? [];
  const activeImage = images[imageIndex] ?? images[0];
  const cleanTg = telegramUsername.replace(/^@/, '').trim();
  const tgConfigured = Boolean(cleanTg) || isTelegramConfigured();
  const tgHref = property
    ? cleanTg
      ? `https://t.me/${cleanTg}?text=${encodeURIComponent(
          `Здравствуйте, Ирина Митрофановна! Интересует объект: «${property.title}» (${property.city}, ${property.priceLabel}).`
        )}`
      : buildTelegramUrl(
          `Здравствуйте, Ирина Митрофановна! Интересует объект: «${property.title}» (${property.city}, ${property.priceLabel}).`
        )
    : '#contacts';

  return (
    <AnimatePresence>
      {property && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="property-modal-title"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-[#0B0D10]/78 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Панель объекта */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
            className="relative z-10 flex max-h-[92svh] w-full max-w-[1040px] flex-col overflow-hidden bg-[#FDFBF7] text-[#16181A] shadow-2xl sm:max-h-[90svh] sm:grid sm:grid-cols-12"
          >
            {/* Кнопка закрытия */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть карточку объекта"
              className="absolute right-3.5 top-3.5 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#16181A]/15 bg-[#FDFBF7]/92 text-[#16181A] shadow-sm backdrop-blur-sm transition-colors hover:border-[#B68D5E] hover:bg-[#111316] hover:text-[#F5F2EC]"
            >
              <X className="h-4.5 w-4.5" strokeWidth={1.8} />
            </button>

            {/* Левая колонка: Фотогалерея */}
            <div className="relative bg-[#111316] sm:col-span-6 lg:col-span-7">
              <div className="relative aspect-[4/3] w-full sm:h-full sm:aspect-auto">
                {activeImage && (
                  <img
                    src={resolveAssetUrl(activeImage)}
                    alt={`${property.title} — фото ${imageIndex + 1}`}
                    className="h-full w-full object-cover"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/65 to-transparent"
                />

                {/* Метки */}
                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                  <span className="glass-dark rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#F5F2EC]">
                    {property.dealType === 'rent' ? 'Аренда' : 'Продажа'}
                  </span>
                  {property.badge && (
                    <span className="rounded-full bg-[#B68D5E] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#111316]">
                      {property.badge}
                    </span>
                  )}
                </div>

                {/* Навигация по фото */}
                {images.length > 1 && (
                  <>
                    <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 items-center justify-between">
                      <button
                        type="button"
                        onClick={() =>
                          setImageIndex((prev) => (prev - 1 + images.length) % images.length)
                        }
                        aria-label="Предыдущее фото"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#111316]/65 text-[#F5F2EC] backdrop-blur-sm transition-colors hover:bg-[#B68D5E] hover:text-[#111316]"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setImageIndex((prev) => (prev + 1) % images.length)
                        }
                        aria-label="Следующее фото"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#111316]/65 text-[#F5F2EC] backdrop-blur-sm transition-colors hover:bg-[#B68D5E] hover:text-[#111316]"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </div>
                    <div className="absolute bottom-4 left-4 flex items-center gap-2">
                      {images.map((img, i) => (
                        <button
                          key={img + i}
                          type="button"
                          onClick={() => setImageIndex(i)}
                          aria-label={`Показать фото ${i + 1}`}
                          className={`h-1.5 cursor-pointer rounded-full transition-all ${
                            i === imageIndex
                              ? 'w-7 bg-[#E4CFAF]'
                              : 'w-2 bg-[#F5F2EC]/45 hover:bg-[#F5F2EC]/75'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Правая колонка: Описание и действия */}
            <div className="flex max-h-[58svh] flex-col justify-between overflow-y-auto p-5 sm:col-span-6 sm:max-h-[90svh] sm:p-6 lg:col-span-5 lg:p-7">
              <div>
                <div className="flex items-start gap-1.5 pr-12 text-xs font-medium uppercase leading-[1.4] tracking-[0.12em] text-[#9B7448]">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
                  <span>
                    {property.city} · {property.district}
                  </span>
                </div>

                <h3
                  id="property-modal-title"
                  className="mt-2.5 font-display text-[28px] font-medium leading-[1.06] text-[#16181A] sm:text-[31px]"
                >
                  {property.title}
                </h3>

                <p className="mt-1 text-xs text-[#6E675C]">{property.address}</p>

                <p className="mt-3 font-display text-[32px] font-medium leading-none tabular-nums text-[#16181A]">
                  {property.priceLabel}
                </p>

                {/* Характеристики */}
                <div className="mt-4 grid grid-cols-3 gap-2.5 border-y border-[#16181A]/10 py-3.5 text-center">
                  <div>
                    <BedDouble className="mx-auto h-4 w-4 text-[#9B7448]" strokeWidth={1.6} />
                    <p className="mt-1 text-sm font-semibold tabular-nums">
                      {property.rooms} комн.
                    </p>
                    <p className="text-[11px] text-[#6E675C]">Комнаты</p>
                  </div>
                  <div className="border-x border-[#16181A]/10">
                    <Maximize2 className="mx-auto h-4 w-4 text-[#9B7448]" strokeWidth={1.6} />
                    <p className="mt-1 text-sm font-semibold tabular-nums">
                      {property.area} м²
                    </p>
                    <p className="text-[11px] text-[#6E675C]">Площадь</p>
                  </div>
                  <div>
                    <Layers className="mx-auto h-4 w-4 text-[#9B7448]" strokeWidth={1.6} />
                    <p className="mt-1 text-sm font-semibold tabular-nums">
                      {property.plotArea
                        ? `${property.plotArea} сот.`
                        : property.floor ?? '—'}
                    </p>
                    <p className="text-[11px] text-[#6E675C]">
                      {property.plotArea ? 'Участок' : 'Этаж'}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-[13.5px] leading-[1.64] text-[#4E5259]">
                  {property.description}
                </p>

                {/* Особенности */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {property.features.map((feat) => (
                    <span
                      key={feat}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#16181A]/10 bg-[#F6F3EE] px-2.5 py-1 text-[11.5px] text-[#2C2F34]"
                    >
                      <Check className="h-3 w-3 text-[#9B7448]" strokeWidth={2.2} />
                      {feat}
                    </span>
                  ))}
                </div>
              </div>

              {/* Кнопки */}
              <div className="mt-5 space-y-2 border-t border-[#16181A]/10 pt-4">
                <button
                  type="button"
                  onClick={() => onRequestViewing(property)}
                  className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#111316] px-6 text-sm font-semibold text-[#F5F2EC] transition-colors hover:bg-[#9B7448]"
                >
                  Записаться на просмотр
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
                </button>

                {tgConfigured ? (
                  <a
                    href={tgHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#16181A]/16 bg-transparent px-6 text-sm font-medium text-[#16181A] transition-colors hover:border-[#B68D5E] hover:bg-[#B68D5E]/10"
                  >
                    <MessageCircle className="h-4 w-4 text-[#9B7448]" strokeWidth={1.7} />
                    Уточнить в Telegram
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRequestViewing(property)}
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#16181A]/14 px-5 text-xs font-medium text-[#555960] transition-colors hover:border-[#B68D5E] hover:text-[#16181A]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#9B7448]" strokeWidth={1.7} />
                    Telegram: [ДОБАВИТЬ] — оставить заявку на сайте
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
