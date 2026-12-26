import { ArrowUpRight, Check } from 'lucide-react';
import { Reveal } from '../ui/MotionPrimitives';
import type { ServiceOption } from '../../types/property';

interface ServiceItem {
  index: string;
  title: string;
  serviceOption: ServiceOption;
  summary: string;
  points: string[];
  spanClass: string;
  toneClass: string;
  buttonLabel: string;
}

const SERVICES: ServiceItem[] = [
  {
    index: '01',
    title: 'Покупка недвижимости',
    serviceOption: 'Покупка недвижимости',
    summary:
      'Подберу квартиру, дом или участок строго под ваш бюджет, образ жизни и планы. Организую показы, помогу оценить реальную стоимость и проверю юридическую чистоту объекта.',
    points: [
      'Отбор только проверенных вариантов без «фейков»',
      'Аргументированный торг в интересах покупателя',
      'Проверка документов и сопровождение до ключей',
    ],
    spanClass: 'lg:col-span-7',
    toneClass: 'bg-[#FDFBF7] border-[#16181A]/10 text-[#16181A]',
    buttonLabel: 'Подобрать объект',
  },
  {
    index: '02',
    title: 'Продажа недвижимости',
    serviceOption: 'Продажа недвижимости',
    summary:
      'Помогу продать объект по справедливой рыночной цене и в понятные сроки. Возьму на себя подготовку презентации, отбор звонков, показы и переговоры с покупателем.',
    points: [
      'Объективная оценка стоимости по району',
      'Грамотная подача и ведение показов',
      'Контроль расчётов и регистрации сделки',
    ],
    spanClass: 'lg:col-span-5',
    toneClass: 'bg-[#16181A] border-[#16181A] text-[#F5F2EC]',
    buttonLabel: 'Оценить и продать',
  },
  {
    index: '03',
    title: 'Аренда недвижимости',
    serviceOption: 'Аренда недвижимости',
    summary:
      'Сопровождаю долгосрочную аренду для собственников и арендаторов. Помогаю найти аккуратных жильцов или достойную квартиру с прозрачным и безопасным договором.',
    points: [
      'Подбор квартир и домов под ваш срок и запрос',
      'Понятный договор найма без скрытых пунктов',
      'Личное присутствие на просмотре и передаче',
    ],
    spanClass: 'lg:col-span-5',
    toneClass: 'bg-[#ECE7DF] border-[#16181A]/10 text-[#16181A]',
    buttonLabel: 'Найти аренду',
  },
  {
    index: '04',
    title: 'Консультации',
    serviceOption: 'Консультация по недвижимости',
    summary:
      'Если вы только планируете переезд, хотите сравнить Казань, Зеленодольск и Волжск или разобраться со сложной сделкой — проведу спокойный предметный разбор ситуации.',
    points: [
      'Разбор документов, ипотечных и альтернативных схем',
      'Сравнение районов, домов и ликвидности',
      'Чёткий пошаговый план действий после встречи',
    ],
    spanClass: 'lg:col-span-7',
    toneClass: 'bg-[#FDFBF7] border-[#16181A]/10 text-[#16181A]',
    buttonLabel: 'Записаться на консультацию',
  },
];

interface ServicesSectionProps {
  onSelectService: (service: ServiceOption) => void;
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="relative bg-[#ECE7DF]/55 py-20 text-[#16181A] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 border-b border-[#16181A]/12 pb-10 lg:flex-row lg:items-end">
          <Reveal className="max-w-[640px]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9B7448]">
              Услуги
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.65rem)] font-medium leading-[1.05]">
              Решения для любых задач с&nbsp;недвижимостью
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="max-w-[380px] text-sm leading-[1.68] text-[#555960]">
            От первого вопроса и оценки объекта до безопасного подписания договора — вы всегда знаете, что происходит на следующем шаге.
          </Reveal>
        </div>

        {/* Асимметричная редакционная сетка 7/5 + 5/7 */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
          {SERVICES.map((service, idx) => {
            const isDark = service.index === '02';
            return (
              <Reveal
                key={service.index}
                delay={idx * 0.06}
                className={`${service.spanClass}`}
              >
                <article
                  className={`group flex h-full flex-col justify-between border p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_-30px_rgba(17,19,22,0.22)] sm:p-9 lg:p-10 ${service.toneClass}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <span
                        className={`font-display text-4xl font-light tabular-nums ${
                          isDark ? 'text-[#D8B68B]' : 'text-[#9B7448]'
                        }`}
                      >
                        {service.index}
                      </span>
                      <span
                        className={`h-px w-12 self-center transition-all duration-300 group-hover:w-20 ${
                          isDark ? 'bg-[#B68D5E]/60' : 'bg-[#16181A]/20'
                        }`}
                      />
                    </div>

                    <h3 className="mt-6 font-display text-[clamp(1.75rem,2.6vw,2.45rem)] font-medium leading-[1.12]">
                      {service.title}
                    </h3>

                    <p
                      className={`mt-4 max-w-[540px] text-[15px] leading-[1.7] ${
                        isDark ? 'text-[#C8CBD1]' : 'text-[#52565E]'
                      }`}
                    >
                      {service.summary}
                    </p>

                    <ul className="mt-7 space-y-2.5">
                      {service.points.map((point) => (
                        <li
                          key={point}
                          className={`flex items-start gap-2.5 text-[14px] ${
                            isDark ? 'text-[#E8E4DC]' : 'text-[#2E3136]'
                          }`}
                        >
                          <Check
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              isDark ? 'text-[#D8B68B]' : 'text-[#9B7448]'
                            }`}
                            strokeWidth={2}
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className={`mt-9 border-t pt-6 ${
                      isDark ? 'border-[#F5F2EC]/12' : 'border-[#16181A]/10'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectService(service.serviceOption)}
                      className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                        isDark
                          ? 'text-[#E4CFAF] hover:text-[#F5F2EC]'
                          : 'text-[#16181A] hover:text-[#9B7448]'
                      }`}
                    >
                      {service.buttonLabel}
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        strokeWidth={1.8}
                      />
                    </button>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
