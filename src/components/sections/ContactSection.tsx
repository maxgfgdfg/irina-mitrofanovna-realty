import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import {
  REALTOR_CONFIG,
  buildTelegramUrl,
  isPhoneConfigured,
  isTelegramConfigured,
} from '../../config/realtor';
import type {
  City,
  InquiryContext,
  InquiryPayload,
  ServiceOption,
  SiteProfile,
} from '../../types/property';
import { saveInquiryLocally } from '../../services/catalog';
import { EASE_OUT_EXPO, Reveal } from '../ui/MotionPrimitives';

const SERVICE_OPTIONS: ServiceOption[] = [
  'Подбор объекта под запрос',
  'Покупка недвижимости',
  'Продажа недвижимости',
  'Аренда недвижимости',
  'Консультация по недвижимости',
];

const CITIES: City[] = ['Казань', 'Зеленодольск', 'Волжск'];

interface ContactSectionProps {
  profile: SiteProfile;
  inquiryContext: InquiryContext | null;
}

export function ContactSection({ profile, inquiryContext }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [city, setCity] = useState<City>('Казань');
  const [service, setService] = useState<ServiceOption>('Подбор объекта под запрос');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<InquiryPayload | null>(null);

  useEffect(() => {
    if (!inquiryContext) return;
    if (inquiryContext.city) setCity(inquiryContext.city);
    if (inquiryContext.service) setService(inquiryContext.service);
    if (inquiryContext.propertyTitle) {
      setMessage(
        `Интересует объект «${inquiryContext.propertyTitle}». Подскажите, пожалуйста, доступное время для просмотра.`
      );
    } else if (inquiryContext.note) {
      setMessage(inquiryContext.note);
    }
    setSubmitted(null);
    setError(null);
  }, [inquiryContext]);

  const cleanPhoneRaw = profile.phoneRaw || REALTOR_CONFIG.phoneRaw;
  const displayPhone = profile.phoneDisplay || REALTOR_CONFIG.phoneDisplay;
  const phoneReady = Boolean(cleanPhoneRaw.trim()) || isPhoneConfigured();

  const cleanTg = (profile.telegramUsername || REALTOR_CONFIG.telegramUsername)
    .replace(/^@/, '')
    .trim();
  const tgReady = Boolean(cleanTg) || isTelegramConfigured();
  const tgUrl = cleanTg
    ? `https://t.me/${cleanTg}?text=${encodeURIComponent(
        `Здравствуйте, ${profile.name}! Хочу проконсультироваться по недвижимости (${city}).`
      )}`
    : buildTelegramUrl(
        `Здравствуйте, ${profile.name}! Хочу проконсультироваться по недвижимости (${city}).`
      );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedContact = contact.trim();

    if (trimmedName.length < 2) {
      setError('Пожалуйста, укажите ваше имя.');
      return;
    }
    if (trimmedContact.length < 5) {
      setError('Укажите телефон или Telegram, чтобы я могла с вами связаться.');
      return;
    }

    const payload: InquiryPayload = {
      id: `inq-${Date.now()}`,
      name: trimmedName,
      contact: trimmedContact,
      city,
      service,
      propertyTitle: inquiryContext?.propertyTitle,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };

    saveInquiryLocally(payload);
    setError(null);
    setSubmitted(payload);
  };

  const handleReset = () => {
    setSubmitted(null);
    setName('');
    setContact('');
    setMessage('');
    setError(null);
  };

  return (
    <section
      id="contacts"
      className="relative overflow-hidden bg-[#F6F3EE] py-20 text-[#16181A] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Левая колонка: Прямые контакты */}
          <Reveal className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9B7448]">
                Контакты
              </p>
              <h2 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.6rem)] font-medium leading-[1.06]">
                Обсудим вашу{' '}
                <span className="italic text-[#7A5B37]">задачу</span> лично
              </h2>
              <p className="mt-5 max-w-[440px] text-[15px] leading-[1.72] text-[#52565E]">
                Напишите в удобном формате или оставьте заявку. Я свяжусь с вами, уточню детали и предложу план действий без навязывания.
              </p>

              {/* Карточки контактов */}
              <div className="mt-9 space-y-4">
                <div className="flex items-start gap-4 border border-[#16181A]/10 bg-[#FDFBF7] p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#B68D5E]/35 text-[#9B7448]">
                    <Phone className="h-[18px] w-[18px]" strokeWidth={1.6} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#7A7266]">
                      Телефон
                    </p>
                    {phoneReady ? (
                      <a
                        href={`tel:${cleanPhoneRaw}`}
                        className="mt-1 block text-lg font-semibold tabular-nums text-[#16181A] transition-colors hover:text-[#9B7448]"
                      >
                        {displayPhone}
                      </a>
                    ) : (
                      <p className="mt-1 text-base font-semibold text-[#16181A]">
                        [ДОБАВИТЬ]
                      </p>
                    )}
                    <p className="mt-0.5 text-xs text-[#6E675C]">
                      {profile.responseTime}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 border border-[#16181A]/10 bg-[#FDFBF7] p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#B68D5E]/35 text-[#9B7448]">
                    <Send className="h-[18px] w-[18px]" strokeWidth={1.6} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#7A7266]">
                      Telegram
                    </p>
                    <p className="mt-1 text-base font-semibold text-[#16181A]">
                      {tgReady ? `@${cleanTg}` : '[ДОБАВИТЬ]'}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6E675C]">
                      Удобный канал для подборок, фото и быстрых вопросов
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 border border-[#16181A]/10 bg-[#FDFBF7] p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#B68D5E]/35 text-[#9B7448]">
                    <MapPin className="h-[18px] w-[18px]" strokeWidth={1.6} />
                  </span>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#7A7266]">
                      Города работы
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-base font-semibold text-[#16181A]">
                      <span>Зеленодольск</span>
                      <span aria-hidden="true" className="text-[#B68D5E]">·</span>
                      <span>Казань</span>
                      <span aria-hidden="true" className="text-[#B68D5E]">·</span>
                      <span>Волжск</span>
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#6E675C]">
                      <Clock className="h-3.5 w-3.5 text-[#9B7448]" />
                      {profile.workingHours}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Кнопка связи через Telegram */}
            <div className="mt-7">
              {tgReady ? (
                <a
                  href={tgUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-[#111316] px-7 text-sm font-semibold text-[#F5F2EC] transition-colors hover:bg-[#9B7448] sm:w-auto"
                >
                  <Send className="h-4 w-4" strokeWidth={1.8} />
                  Написать в Telegram
                </a>
              ) : (
                <a
                  href="#contact-form"
                  onClick={() =>
                    document.getElementById('inquiry-name')?.focus({ preventScroll: true })
                  }
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-[#111316] px-7 text-sm font-semibold text-[#F5F2EC] transition-colors hover:bg-[#9B7448] sm:w-auto"
                >
                  <Send className="h-4 w-4" strokeWidth={1.8} />
                  Связаться через Telegram
                </a>
              )}
              {!tgReady && (
                <p className="mt-2.5 text-[11px] text-[#7A7266]">
                  Чтобы активировать прямой переход в чат, добавьте username в{' '}
                  <code className="rounded bg-[#16181A]/6 px-1.5 py-0.5">
                    src/config/realtor.ts
                  </code>
                  .
                </p>
              )}
            </div>
          </Reveal>

          {/* Правая колонка: Форма обратной связи */}
          <Reveal delay={0.08} className="lg:col-span-7">
            <div
              id="contact-form"
              className="border border-[#16181A]/10 bg-[#FDFBF7] p-6 shadow-[0_24px_70px_-42px_rgba(17,19,22,0.22)] sm:p-9 lg:p-11"
            >
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                    className="flex min-h-[420px] flex-col items-start justify-center"
                  >
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#B68D5E]/15 text-[#9B7448]">
                      <CheckCircle2 className="h-7 w-7" strokeWidth={1.7} />
                    </span>
                    <h3 className="mt-6 font-display text-4xl font-medium text-[#16181A]">
                      Заявка принята
                    </h3>
                    <p className="mt-3 max-w-[460px] text-[15px] leading-[1.7] text-[#52565E]">
                      Спасибо, <strong className="text-[#16181A]">{submitted.name}</strong>. Обращение по направлению «{submitted.service}» ({submitted.city}) сохранено локально в демонстрационном режиме.
                    </p>
                    <div className="mt-6 w-full border-l-2 border-[#B68D5E] bg-[#F6F3EE] px-4 py-3 text-xs leading-[1.6] text-[#555960]">
                      Контакт для ответа:{' '}
                      <strong className="text-[#16181A]">{submitted.contact}</strong>
                      <br />
                      После подключения Telegram Bot API эта заявка будет автоматически приходить Ирине Митрофановне в Telegram.
                    </div>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="mt-8 inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full border border-[#16181A]/18 px-6 text-sm font-medium text-[#16181A] transition-colors hover:border-[#111316] hover:bg-[#111316] hover:text-[#F5F2EC]"
                    >
                      Отправить ещё одно обращение
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    <div>
                      <h3 className="font-display text-3xl font-medium text-[#16181A]">
                        Оставить заявку
                      </h3>
                      <p className="mt-1.5 text-sm text-[#6E675C]">
                        Опишите задачу в паре строк — я подготовлю ответ к первому разговору.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="inquiry-name"
                          className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#555960]"
                        >
                          Ваше имя *
                        </label>
                        <input
                          id="inquiry-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Например, Анна"
                          required
                          className="min-h-[48px] w-full border-b border-[#16181A]/20 bg-transparent px-1 text-[15px] text-[#16181A] placeholder:text-[#9A958D] transition-colors focus:border-[#B68D5E] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="inquiry-contact"
                          className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#555960]"
                        >
                          Телефон или Telegram *
                        </label>
                        <input
                          id="inquiry-contact"
                          type="text"
                          value={contact}
                          onChange={(e) => setContact(e.target.value)}
                          placeholder="+7 (900) ... или @username"
                          required
                          className="min-h-[48px] w-full border-b border-[#16181A]/20 bg-transparent px-1 text-[15px] text-[#16181A] placeholder:text-[#9A958D] transition-colors focus:border-[#B68D5E] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="inquiry-city"
                          className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#555960]"
                        >
                          Город
                        </label>
                        <select
                          id="inquiry-city"
                          value={city}
                          onChange={(e) => setCity(e.target.value as City)}
                          className="min-h-[48px] w-full cursor-pointer border-b border-[#16181A]/20 bg-transparent px-1 text-[15px] text-[#16181A] transition-colors focus:border-[#B68D5E] focus:outline-none"
                        >
                          {CITIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="inquiry-service"
                          className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#555960]"
                        >
                          Услуга
                        </label>
                        <select
                          id="inquiry-service"
                          value={service}
                          onChange={(e) => setService(e.target.value as ServiceOption)}
                          className="min-h-[48px] w-full cursor-pointer border-b border-[#16181A]/20 bg-transparent px-1 text-[15px] text-[#16181A] transition-colors focus:border-[#B68D5E] focus:outline-none"
                        >
                          {SERVICE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-message"
                        className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#555960]"
                      >
                        Комментарий или пожелания
                      </label>
                      <textarea
                        id="inquiry-message"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Бюджет, количество комнат, район или удобное время для звонка..."
                        className="w-full resize-none border border-[#16181A]/14 bg-[#F6F3EE]/60 p-3.5 text-[15px] leading-[1.6] text-[#16181A] placeholder:text-[#9A958D] transition-colors focus:border-[#B68D5E] focus:bg-[#FDFBF7] focus:outline-none"
                      />
                    </div>

                    {error && (
                      <p role="alert" className="text-sm font-medium text-[#9F3329]">
                        {error}
                      </p>
                    )}

                    <div className="flex flex-col items-start justify-between gap-4 pt-2 sm:flex-row sm:items-center">
                      <button
                        type="submit"
                        className="group inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#B68D5E] px-8 text-sm font-semibold text-[#111316] transition-all duration-200 hover:bg-[#9B7448] hover:text-[#F5F2EC] active:scale-[0.98] sm:w-auto"
                      >
                        Отправить заявку
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </button>

                      <span className="text-[11px] text-[#7A7266]">
                        Демо-режим: отправка сохраняется локально без спама.
                      </span>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
