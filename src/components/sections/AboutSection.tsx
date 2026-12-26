import { ShieldCheck, MapPinned, HeartHandshake } from 'lucide-react';
import { Reveal } from '../ui/MotionPrimitives';
import type { SiteProfile } from '../../types/property';
import { resolveAssetUrl } from '../../utils/assets';

const ADVANTAGES = [
  {
    icon: MapPinned,
    title: 'Знание трёх рынков изнутри',
    text: 'Сравниваю районы, застройщиков, инфраструктуру и реальные цены сделок в Казани, Зеленодольске и Волжске.',
  },
  {
    icon: ShieldCheck,
    title: 'Внимание к документам и деталям',
    text: 'Проверяю историю объекта, собственников и обременения, чтобы вы принимали решение с полным спокойствием.',
  },
  {
    icon: HeartHandshake,
    title: 'Спокойные переговоры без давления',
    text: 'Не навязываю неподходящие варианты. Моя задача — услышать вас и защитить ваши интересы на каждом шаге.',
  },
];

interface AboutSectionProps {
  profile: SiteProfile;
}

export function AboutSection({ profile }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[#F6F3EE] py-20 text-[#16181A] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Левая колонка: Портрет с редакционной рамкой */}
          <Reveal className="lg:col-span-5">
            <div className="relative mx-auto max-w-[460px] lg:mx-0">
              <div
                aria-hidden="true"
                className="absolute -left-3.5 -top-3.5 hidden h-full w-full border border-[#B68D5E]/40 sm:block"
              />
              <div className="relative overflow-hidden bg-[#ECE7DF]">
                <div className="aspect-[3/4] w-full overflow-hidden">
                  <img
                    src={resolveAssetUrl(profile.aboutPortrait)}
                    alt={`${profile.name} — частный риелтор`}
                    className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#16181A]/12 pt-3 text-xs">
                <span className="font-medium tracking-[0.04em] text-[#16181A]">
                  {profile.name}
                </span>
                <span className="uppercase tracking-[0.12em] text-[#6E675C]">
                  {profile.role}
                </span>
              </div>
            </div>
          </Reveal>

          {/* Правая колонка: Представление и подход */}
          <div className="lg:col-span-7 lg:pt-4">
            <Reveal>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9B7448]">
                Обо мне
              </p>
              <h2 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.75rem)] font-medium leading-[1.06] text-[#16181A]">
                Личный советник{' '}
                <span className="italic text-[#7A5B37]">в&nbsp;вопросах</span>{' '}
                недвижимости
              </h2>
            </Reveal>

            <Reveal delay={0.08} className="mt-7 space-y-5 text-[15.5px] leading-[1.78] text-[#4A4E55] sm:text-base">
              <p>{profile.aboutParagraph1}</p>
              <p>{profile.aboutParagraph2}</p>
            </Reveal>

            {/* Преимущества сотрудничества */}
            <div className="mt-11 divide-y divide-[#16181A]/10 border-t border-[#16181A]/10">
              {ADVANTAGES.map((item, index) => {
                const Icon = item.icon;
                return (
                  <Reveal
                    key={item.title}
                    delay={0.1 + index * 0.06}
                    className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:items-start sm:gap-5"
                  >
                    <div className="flex items-center gap-3 sm:col-span-5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#B68D5E]/35 bg-[#FDFBF7] text-[#9B7448]">
                        <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                      </span>
                      <h3 className="text-[15px] font-semibold text-[#16181A]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-[14.5px] leading-[1.68] text-[#555960] sm:col-span-7">
                      {item.text}
                    </p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
