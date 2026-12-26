import { Suspense, lazy, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowRight, Compass, MapPin } from 'lucide-react';
import { EASE_OUT_EXPO } from '../ui/MotionPrimitives';

import { resolveAssetUrl } from '../../utils/assets';
import type { SiteProfile } from '../../types/property';

const ArchitecturalScene = lazy(() => import('../three/ArchitecturalScene'));

interface HeroSectionProps {
  profile: SiteProfile;
  onSelectCatalog: () => void;
  onContactClick: () => void;
}

export function HeroSection({
  profile,
  onSelectCatalog,
  onContactClick,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const mediaY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#111316] pt-28 text-[#F5F2EC] sm:pt-32 lg:pt-36"
    >
      {/* Тёплая радиальная светотень и тонкий 3D-макет */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_32%,rgba(182,141,94,0.16),transparent_56%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 surface-grain opacity-40"
      />
      <Suspense fallback={null}>
        <ArchitecturalScene />
      </Suspense>

      {/* Нижняя виньетка для читаемости */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#111316] via-[#111316]/60 to-transparent"
      />

      {/* Основная асимметричная композиция */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1380px] flex-1 grid-cols-1 items-center gap-12 px-5 pb-12 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:pb-14">
        {/* Левая колонка: Типографика и действия */}
        <div className="lg:col-span-6 xl:col-span-5">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-[#B68D5E]/35 bg-[#B68D5E]/10 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#E4CFAF]"
          >
            <MapPin className="h-3.5 w-3.5 text-[#B68D5E]" strokeWidth={1.8} />
            Зеленодольск · Казань · Волжск
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.68, delay: 0.06, ease: EASE_OUT_EXPO }}
            className="font-display text-[clamp(2.9rem,5.4vw,5.1rem)] font-medium leading-[0.98] tracking-[-0.025em] text-[#F5F2EC]"
          >
            {profile.heroTitle}{' '}
            <span className="italic text-[#D8B68B]">{profile.heroAccent}</span>{' '}
            {profile.heroTitleEnd}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.62, delay: 0.14, ease: EASE_OUT_EXPO }}
            className="mt-7 max-w-[490px] text-[15px] leading-[1.7] text-[#C5C8CE] sm:text-base"
          >
            {profile.heroSubtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.56, delay: 0.22, ease: EASE_OUT_EXPO }}
            className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center"
          >
            <button
              type="button"
              onClick={onSelectCatalog}
              className="group inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#B68D5E] px-7 text-[14px] font-semibold tracking-[0.015em] text-[#111316] transition-all duration-200 hover:bg-[#C9A57A] active:scale-[0.98]"
            >
              Подобрать недвижимость
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                strokeWidth={1.9}
              />
            </button>

            <button
              type="button"
              onClick={onContactClick}
              className="inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#F5F2EC]/22 bg-[#F5F2EC]/[0.04] px-7 text-[14px] font-medium text-[#F5F2EC] transition-all duration-200 hover:border-[#B68D5E]/70 hover:bg-[#B68D5E]/12 active:scale-[0.98]"
            >
              Связаться
            </button>
          </motion.div>
        </div>

        {/* Правая колонка: Крупный архитектурный кадр с параллаксом */}
        <motion.div
          initial={{ opacity: 0, y: 26, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.78, delay: 0.12, ease: EASE_OUT_EXPO }}
          className="relative lg:col-span-6 xl:col-span-7"
        >
          <div className="relative overflow-hidden border border-[#F5F2EC]/14 bg-[#181B20] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.85)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <motion.img
                src={resolveAssetUrl(profile.heroImage)}
                alt="Панорамная гостиная современной квартиры с видом на реку"
                style={{ y: mediaY, scale: mediaScale }}
                className="h-full w-full object-cover will-change-transform"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111316]/65 via-transparent to-[#111316]/15"
              />
            </div>

            {/* Нижняя стеклянная подпись (под фото на мобильном, оверлей на планшете/десктопе) */}
            <div className="glass-dark flex flex-col justify-between gap-2 px-4 py-3.5 sm:absolute sm:bottom-6 sm:left-6 sm:right-6 sm:flex-row sm:items-center sm:px-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#D8B68B]">
                  Фокус работы
                </p>
                <p className="mt-0.5 text-sm font-medium text-[#F5F2EC]">
                  Подбор квартир и загородных домов под ваш запрос
                </p>
              </div>
              <button
                type="button"
                onClick={onSelectCatalog}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F5F2EC] transition-colors hover:text-[#D8B68B]"
              >
                В каталог
                <ArrowDownRight className="h-4 w-4 text-[#B68D5E]" />
              </button>
            </div>
          </div>

          {/* Тонкая архитектурная рамка со смещением */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-3.5 -right-3.5 -z-10 hidden h-full w-full border border-[#B68D5E]/28 lg:block"
          />
        </motion.div>
      </div>

      {/* Нижняя редакционная лента ключевых ориентиров */}
      <div className="relative z-10 border-t border-[#F5F2EC]/10 bg-[#111316]/75 backdrop-blur-sm">
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 divide-y divide-[#F5F2EC]/10 px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3.5 py-4 sm:pr-6">
            <Compass className="h-4 w-4 shrink-0 text-[#B68D5E]" strokeWidth={1.6} />
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-[#A6ABB3]">
                География
              </p>
              <p className="text-sm font-medium text-[#F5F2EC]">
                Казань, Зеленодольск и Волжск
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 py-4 sm:px-6">
            <span className="font-display text-2xl tabular-nums text-[#D8B68B]">
              04
            </span>
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-[#A6ABB3]">
                Направления
              </p>
              <p className="text-sm font-medium text-[#F5F2EC]">
                Покупка, продажа, аренда и консультации
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 py-4 sm:pl-6">
            <span className="font-display text-2xl text-[#D8B68B]">1 : 1</span>
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-[#A6ABB3]">
                Формат работы
              </p>
              <p className="text-sm font-medium text-[#F5F2EC]">
                Личное ведение без передачи помощникам
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
