import { REALTOR_CONFIG } from '../../config/realtor';
import type { SiteProfile } from '../../types/property';

interface FooterProps {
  profile: SiteProfile;
}

export function Footer({ profile }: FooterProps) {
  const cleanTg = (profile.telegramUsername || REALTOR_CONFIG.telegramUsername)
    .replace(/^@/, '')
    .trim();
  const displayPhone =
    profile.phoneRaw.trim() || REALTOR_CONFIG.phoneRaw.trim()
      ? profile.phoneDisplay || REALTOR_CONFIG.phoneDisplay
      : '[ДОБАВИТЬ]';

  return (
    <footer className="border-t border-[#F5F2EC]/10 bg-[#111316] text-[#F5F2EC]">
      <div className="mx-auto max-w-[1380px] px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 items-center justify-center border border-[#B68D5E]/60 font-display text-lg text-[#F5F2EC]">
                {REALTOR_CONFIG.monogram}
              </span>
              <div>
                <p className="font-display text-2xl leading-none text-[#F5F2EC]">
                  {REALTOR_CONFIG.name}
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#A6ABB3]">
                  Частный риелтор
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-[360px] text-sm leading-[1.7] text-[#A6ABB3]">
              Покупка, продажа, аренда и персональные консультации по недвижимости. Индивидуальное сопровождение каждой сделки.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D8B68B]">
              Навигация
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C5C8CE]">
              <li>
                <a href="#about" className="transition-colors hover:text-[#F5F2EC]">
                  Обо мне
                </a>
              </li>
              <li>
                <a href="#services" className="transition-colors hover:text-[#F5F2EC]">
                  Услуги
                </a>
              </li>
              <li>
                <a href="#catalog" className="transition-colors hover:text-[#F5F2EC]">
                  Каталог объектов
                </a>
              </li>
              <li>
                <a href="#process" className="transition-colors hover:text-[#F5F2EC]">
                  Этапы работы
                </a>
              </li>
              <li>
                <a href="#reviews" className="transition-colors hover:text-[#F5F2EC]">
                  Отзывы
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D8B68B]">
              География и контакты
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C5C8CE]">
              <li>Города: Зеленодольск, Казань, Волжск</li>
              <li>
                Телефон: <span className="text-[#F5F2EC]">{displayPhone}</span>
              </li>
              <li>
                Telegram:{' '}
                <span className="text-[#F5F2EC]">
                  {cleanTg ? `@${cleanTg}` : '[ДОБАВИТЬ]'}
                </span>
              </li>
              <li className="pt-2">
                <a
                  href="#tg-app"
                  className="inline-flex items-center gap-1.5 text-xs text-[#D8B68B] underline-offset-4 transition-colors hover:text-[#F5F2EC] hover:underline"
                >
                  Панель управления (Telegram Mini App)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#F5F2EC]/10 pt-6 text-xs text-[#8D929B] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {REALTOR_CONFIG.name}. Все права защищены.
          </p>
          <p>Демонстрационная версия каталога и отзывов</p>
        </div>
      </div>
    </footer>
  );
}
