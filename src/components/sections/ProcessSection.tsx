import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Reveal } from '../ui/MotionPrimitives';

const STEPS = [
  {
    number: '01',
    title: 'Первое обращение и задача',
    description:
      'Вы оставляете заявку на сайте, звоните или пишете в Telegram. Коротко обсуждаем цель, бюджет, желаемый город и сроки.',
  },
  {
    number: '02',
    title: 'Стратегия и подбор',
    description:
      'Для покупателей формирую выверенную подборку объектов. Для продавцов готовлю оценку стоимости и план продвижения.',
  },
  {
    number: '03',
    title: 'Просмотры и переговоры',
    description:
      'Лично организую показы в удобное время, обращаю внимание на нюансы дома и планировки, защищаю вашу позицию в цене и условиях.',
  },
  {
    number: '04',
    title: 'Проверка и документы',
    description:
      'Тщательно проверяю историю объекта, правоустанавливающие документы, прописанных лиц и возможные обременения перед сделкой.',
  },
  {
    number: '05',
    title: 'Сделка и передача ключей',
    description:
      'Сопровождаю подписание договора, безопасные расчёты, регистрацию и итоговую передачу квартиры или дома по акту.',
  },
];

export function ProcessSection() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 60%'],
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="process"
      className="relative bg-[#F6F3EE] py-20 text-[#16181A] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Липкий заголовок */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9B7448]">
                Этапы работы
              </p>
              <h2 className="mt-4 font-display text-[clamp(2.25rem,3.9vw,3.6rem)] font-medium leading-[1.06]">
                Прозрачный путь от звонка до <span className="italic text-[#7A5B37]">ключей</span>
              </h2>
              <p className="mt-6 max-w-[400px] text-[15px] leading-[1.72] text-[#555960]">
                Пять понятных этапов без лишней бюрократии и неожиданностей. На каждом шаге вы заранее знаете сроки и результат.
              </p>
            </Reveal>
          </div>

          {/* Вертикальный таймлайн с прогрессом по скроллу */}
          <div ref={timelineRef} className="relative pl-8 sm:pl-12 lg:col-span-7">
            <div
              aria-hidden="true"
              className="absolute bottom-2 left-2.5 top-2 w-px bg-[#16181A]/12 sm:left-3.5"
            />
            <motion.div
              aria-hidden="true"
              style={{ scaleY: lineScaleY, transformOrigin: 'top' }}
              className="absolute bottom-2 left-2.5 top-2 w-px bg-[#B68D5E] will-change-transform sm:left-3.5"
            />

            <ol className="space-y-8 sm:space-y-10">
              {STEPS.map((step, index) => (
                <Reveal key={step.number} delay={index * 0.05} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-8 top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#B68D5E] bg-[#F6F3EE] sm:-left-12 sm:h-7 sm:w-7"
                  >
                    <span className="h-2 w-2 rounded-full bg-[#B68D5E]" />
                  </span>

                  <div className="border-b border-[#16181A]/10 pb-8 sm:pb-9">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] tabular-nums text-[#9B7448]">
                      Этап {step.number}
                    </span>
                    <h3 className="mt-2 font-display text-[28px] font-medium leading-[1.15] text-[#16181A] sm:text-[32px]">
                      {step.title}
                    </h3>
                    <p className="mt-3 max-w-[540px] text-[15px] leading-[1.7] text-[#52565E]">
                      {step.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
