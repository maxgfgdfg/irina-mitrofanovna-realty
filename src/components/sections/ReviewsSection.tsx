import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { DEMO_REVIEWS } from '../../data/reviews';
import { EASE_OUT_EXPO, Reveal } from '../ui/MotionPrimitives';

export function ReviewsSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + DEMO_REVIEWS.length) % DEMO_REVIEWS.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % DEMO_REVIEWS.length);
  };

  const current = DEMO_REVIEWS[activeIndex];
  const secondary = [
    DEMO_REVIEWS[(activeIndex + 1) % DEMO_REVIEWS.length],
    DEMO_REVIEWS[(activeIndex + 2) % DEMO_REVIEWS.length],
  ];

  return (
    <section
      id="reviews"
      className="relative bg-[#ECE7DF]/55 py-20 text-[#16181A] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 border-b border-[#16181A]/12 pb-10 sm:flex-row sm:items-end">
          <Reveal>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9B7448]">
              Отзывы клиентов
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.25rem,3.9vw,3.55rem)] font-medium leading-[1.06]">
              Впечатления после сделок
            </h2>
          </Reveal>

          <Reveal delay={0.08} className="flex items-center gap-3">
            <span className="mr-2 text-xs tabular-nums text-[#6E675C]">
              0{activeIndex + 1} / 0{DEMO_REVIEWS.length}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Предыдущий отзыв"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#16181A]/18 bg-[#FDFBF7] text-[#16181A] transition-colors hover:border-[#111316] hover:bg-[#111316] hover:text-[#F5F2EC]"
            >
              <ChevronLeft className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Следующий отзыв"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#16181A]/18 bg-[#FDFBF7] text-[#16181A] transition-colors hover:border-[#111316] hover:bg-[#111316] hover:text-[#F5F2EC]"
            >
              <ChevronRight className="h-4.5 w-4.5" />
            </button>
          </Reveal>
        </div>

        {/* Редакционный блок: один главный отзыв + две компактные превью-карточки */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="relative flex h-full min-h-[300px] flex-col justify-between border border-[#16181A]/10 bg-[#FDFBF7] p-7 sm:p-10">
              <Quote
                aria-hidden="true"
                className="h-9 w-9 text-[#B68D5E]/45"
                strokeWidth={1.4}
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                  className="mt-6 flex flex-1 flex-col justify-between"
                >
                  <blockquote className="font-display text-[clamp(1.45rem,2.4vw,2.05rem)] leading-[1.32] text-[#16181A]">
                    «{current.quote}»
                  </blockquote>

                  <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-[#16181A]/10 pt-5">
                    <div>
                      <p className="text-base font-semibold text-[#16181A]">
                        {current.author}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6E675C]">
                        {current.city} · {current.dealSummary}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex items-center gap-0.5" aria-label={`Оценка ${current.rating} из 5`}>
                        {Array.from({ length: current.rating }).map((_, i) => (
                          <Star
                            key={i}
                            className="h-3.5 w-3.5 fill-[#B68D5E] text-[#B68D5E]"
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-[#7A7266]">
                        {current.dateLabel}
                      </span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-5">
            {secondary.map((item) => {
              const targetIndex = DEMO_REVIEWS.findIndex((r) => r.id === item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(targetIndex)}
                  className="group flex flex-1 cursor-pointer flex-col justify-between border border-[#16181A]/10 bg-[#F6F3EE] p-6 text-left transition-all duration-200 hover:border-[#B68D5E]/60 hover:bg-[#FDFBF7]"
                >
                  <p className="line-clamp-3 text-[14.5px] leading-[1.65] text-[#4E5259]">
                    «{item.quote}»
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-[#16181A]/8 pt-3.5 text-xs">
                    <span className="font-semibold text-[#16181A]">
                      {item.author}
                    </span>
                    <span className="text-[#9B7448] transition-transform duration-200 group-hover:translate-x-0.5">
                      {item.city} →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Индикаторы */}
        <div className="mt-7 flex items-center justify-center gap-2">
          {DEMO_REVIEWS.map((review, index) => (
            <button
              key={review.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Показать отзыв ${index + 1}`}
              className={`h-1.5 cursor-pointer rounded-full transition-all duration-200 ${
                index === activeIndex
                  ? 'w-8 bg-[#111316]'
                  : 'w-2 bg-[#16181A]/20 hover:bg-[#B68D5E]'
              }`}
            />
          ))}
        </div>

        <p className="mt-4 text-center text-[11px] text-[#7A7266]">
          Представлены демонстрационные отзывы. Реальные отзывы легко заменить в файле{' '}
          <code className="rounded bg-[#16181A]/6 px-1.5 py-0.5">src/data/reviews.ts</code>.
        </p>
      </div>
    </section>
  );
}
