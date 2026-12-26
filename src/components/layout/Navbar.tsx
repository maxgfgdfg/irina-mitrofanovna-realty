import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { REALTOR_CONFIG } from '../../config/realtor';
import { EASE_OUT_EXPO } from '../ui/MotionPrimitives';

const NAV_LINKS = [
  { href: '#about', label: 'Обо мне' },
  { href: '#services', label: 'Услуги' },
  { href: '#catalog', label: 'Каталог' },
  { href: '#process', label: 'Этапы' },
  { href: '#reviews', label: 'Отзывы' },
];

interface NavbarProps {
  onContactClick: () => void;
}

export function Navbar({ onContactClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    document.body.classList.add('modal-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-[#F5F2EC]/12 bg-[#111316]/95 py-3.5 shadow-[0_8px_30px_-18px_rgba(0,0,0,0.65)] backdrop-blur-md'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="mx-auto flex max-w-[1380px] items-center justify-between px-5 sm:px-8 lg:px-12">
          {/* Бренд */}
          <a
            href="#hero"
            className="group flex items-center gap-3.5 text-[#F5F2EC] focus-visible:outline-[#B68D5E]"
            aria-label="На главную — Ирина Митрофановна"
          >
            <span className="flex h-10 w-10 items-center justify-center border border-[#B68D5E]/60 font-display text-lg font-medium tracking-wider text-[#F5F2EC] transition-colors duration-200 group-hover:border-[#B68D5E] group-hover:bg-[#B68D5E]/15">
              {REALTOR_CONFIG.monogram}
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-display text-xl tracking-wide text-[#F5F2EC] sm:text-[22px]">
                {REALTOR_CONFIG.name}
              </span>
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#A6ABB3]">
                {REALTOR_CONFIG.role}
              </span>
            </span>
          </a>

          {/* Десктоп-навигация */}
          <nav aria-label="Основная навигация" className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[13px] font-medium tracking-[0.04em] text-[#D8D3CA] transition-colors duration-150 hover:text-[#F5F2EC]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Правый блок действий */}
          <div className="flex items-center gap-3">
            <span className="hidden items-center rounded-full border border-[#F5F2EC]/12 bg-[#F5F2EC]/[0.04] px-3.5 py-1.5 text-[11px] tracking-[0.06em] text-[#D8D3CA] xl:inline-flex">
              Казань · Зеленодольск · Волжск
            </span>

            <button
              type="button"
              onClick={onContactClick}
              className="hidden min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-[#B68D5E] px-5 text-[13px] font-semibold tracking-[0.02em] text-[#111316] transition-all duration-200 hover:bg-[#C9A57A] active:scale-[0.98] sm:inline-flex"
            >
              Связаться
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Открыть меню"
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#F5F2EC]/18 text-[#F5F2EC] transition-colors hover:border-[#B68D5E] hover:text-[#B68D5E] lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </header>

      {/* Мобильное меню */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Навигационное меню"
          >
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
              className="absolute inset-y-0 right-0 flex w-full max-w-[340px] flex-col justify-between border-l border-[#F5F2EC]/10 bg-[#111316] px-6 py-6 text-[#F5F2EC] shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#F5F2EC]/10 pb-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center border border-[#B68D5E]/60 font-display text-base text-[#F5F2EC]">
                      {REALTOR_CONFIG.monogram}
                    </span>
                    <span className="font-display text-xl text-[#F5F2EC]">
                      {REALTOR_CONFIG.shortName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Закрыть меню"
                    className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#F5F2EC]/18 text-[#F5F2EC] hover:border-[#B68D5E]"
                  >
                    <X className="h-5 w-5" strokeWidth={1.6} />
                  </button>
                </div>

                <nav className="mt-8 flex flex-col gap-1" aria-label="Мобильная навигация">
                  {NAV_LINKS.map((link, idx) => (
                    <motion.button
                      key={link.href}
                      type="button"
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.05 + idx * 0.04,
                        duration: 0.32,
                        ease: EASE_OUT_EXPO,
                      }}
                      onClick={() => handleNavClick(link.href)}
                      className="flex min-h-[52px] cursor-pointer items-center justify-between border-b border-[#F5F2EC]/8 text-left font-display text-3xl text-[#F5F2EC] transition-colors hover:text-[#B68D5E]"
                    >
                      <span>{link.label}</span>
                      <span className="font-sans text-xs tabular-nums text-[#A6ABB3]">
                        0{idx + 1}
                      </span>
                    </motion.button>
                  ))}
                </nav>
              </div>

              <div className="space-y-4 border-t border-[#F5F2EC]/10 pt-5">
                <p className="text-xs uppercase tracking-[0.14em] text-[#A6ABB3]">
                  Зеленодольск · Казань · Волжск
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onContactClick();
                  }}
                  className="flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#B68D5E] px-6 text-sm font-semibold text-[#111316] transition-colors hover:bg-[#C9A57A]"
                >
                  Связаться с Ириной
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
