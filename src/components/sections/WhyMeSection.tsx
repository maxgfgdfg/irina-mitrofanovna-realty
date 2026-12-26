import { Reveal } from '../ui/MotionPrimitives';

const PILLARS = [
  {
    index: '01',
    title: 'Индивидуальный подход',
    text: 'Вместо шаблонных подборок — внимательный разговор о бюджете, привычках семьи, школе, транспорте и перспективе района. Вы получаете решения, которые подходят именно вам.',
  },
  {
    index: '02',
    title: 'Помощь на каждом этапе сделки',
    text: 'Вы не остаётесь наедине со звонками, переговорами и сложной терминологией. На каждом этапе я объясняю, что происходит сейчас и какой шаг будет следующим.',
  },
  {
    index: '03',
    title: 'Подбор подходящих предложений',
    text: 'Отсеиваю неактуальные объявления, завышенные цены и спорные документы ещё до того, как вы потратите время на выезд и просмотр.',
  },
  {
    index: '04',
    title: 'Сопровождение сделки',
    text: 'Координирую проверку документов, подготовку договора, безопасные расчёты и регистрацию права собственности — до момента передачи ключей.',
  },
];

export function WhyMeSection() {
  return (
    <section
      id="why-me"
      className="relative overflow-hidden bg-[#111316] py-20 text-[#F5F2EC] sm:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(182,141,94,0.14),transparent_52%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 surface-grain opacity-35"
      />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D8B68B]">
              Почему выбирают меня
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.25rem,3.8vw,3.45rem)] font-medium leading-[1.06]">
              Спокойствие <span className="italic text-[#D8B68B]">в&nbsp;каждой</span>{' '}
              детали сделки
            </h2>
            <p className="mt-6 text-[15px] leading-[1.72] text-[#B8BCC4]">
              В недвижимости цена ошибки высока. Частный формат работы позволяет уделять каждой задаче максимум внимания — без спешки и формального подхода.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 gap-px bg-[#F5F2EC]/10 sm:grid-cols-2 lg:col-span-8">
            {PILLARS.map((pillar, idx) => (
              <Reveal
                key={pillar.index}
                delay={idx * 0.06}
                className="flex flex-col justify-between bg-[#15181C] p-7 transition-colors duration-300 hover:bg-[#1B1F25] sm:p-9"
              >
                <div>
                  <span className="font-display text-3xl tabular-nums text-[#D8B68B]">
                    {pillar.index}
                  </span>
                  <h3 className="mt-5 font-display text-[28px] font-medium leading-[1.15] text-[#F5F2EC]">
                    {pillar.title}
                  </h3>
                  <p className="mt-4 text-[14.5px] leading-[1.7] text-[#B8BCC4]">
                    {pillar.text}
                  </p>
                </div>
                <div className="mt-8 h-px w-10 bg-[#B68D5E]/45" />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
