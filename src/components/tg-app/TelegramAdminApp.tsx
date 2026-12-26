import { useEffect, useState, type ChangeEvent } from 'react';
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  CloudUpload,
  Eye,
  EyeOff,
  ExternalLink,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Star,
  Trash2,
  UserRound,
} from 'lucide-react';
import type {
  City,
  DealType,
  GitHubSyncConfig,
  Property,
  PropertyStatus,
  PropertyType,
  SiteContent,
} from '../../types/property';
import { formatPriceLabel } from '../../services/catalog/catalogRepository';
import {
  DEFAULT_GITHUB_REPO,
  clearLocalSiteContent,
  compressImageFile,
  loadSyncConfig,
  publishContentToGitHub,
  saveLocalSiteContent,
  saveSyncConfig,
} from '../../services/contentStore';
import { resolveAssetUrl } from '../../utils/assets';

type AdminTab = 'properties' | 'profile' | 'publish';

const CITIES: City[] = ['Казань', 'Зеленодольск', 'Волжск'];

interface TelegramAdminAppProps {
  initialContent: SiteContent;
  onContentChange: (next: SiteContent) => void;
  onExit: () => void;
}

function hapticLight() {
  try {
    const win = window as unknown as {
      Telegram?: {
        WebApp?: {
          HapticFeedback?: { impactOccurred?: (style: string) => void };
        };
      };
    };
    win.Telegram?.WebApp?.HapticFeedback?.impactOccurred?.('light');
  } catch {
    // noop outside Telegram
  }
}

function createEmptyProperty(): Property {
  return {
    id: `prop-${Date.now()}`,
    title: 'Новый объект',
    subtitle: 'Краткое описание преимущества',
    city: 'Казань',
    district: 'Район',
    address: 'Улица, дом',
    price: 7500000,
    priceLabel: '7 500 000 ₽',
    dealType: 'sale',
    propertyType: 'apartment',
    rooms: 2,
    area: 65,
    floor: '5 / 12',
    images: ['images/prop-kazan-penthouse.jpg'],
    features: ['Свежий ремонт', 'Чистые документы'],
    description: 'Опишите планировку, свет, инфраструктуру и условия сделки.',
    status: 'published',
    updatedAt: new Date().toISOString(),
  };
}

export function TelegramAdminApp({
  initialContent,
  onContentChange,
  onExit,
}: TelegramAdminAppProps) {
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [tab, setTab] = useState<AdminTab>('properties');
  const [editingProp, setEditingProp] = useState<Property | null>(null);
  const [featuresText, setFeaturesText] = useState('');
  const [hasPendingChanges, setHasPendingChanges] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    kind: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [syncConfig, setSyncConfig] = useState<GitHubSyncConfig>({
    owner: DEFAULT_GITHUB_REPO.owner,
    repo: DEFAULT_GITHUB_REPO.repo,
    branch: DEFAULT_GITHUB_REPO.branch,
    token: '',
  });
  const [showToken, setShowToken] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    setContent(initialContent);
  }, [initialContent]);

  useEffect(() => {
    try {
      const win = window as unknown as {
        Telegram?: {
          WebApp?: {
            ready?: () => void;
            expand?: () => void;
            setHeaderColor?: (color: string) => void;
            setBackgroundColor?: (color: string) => void;
          };
        };
      };
      win.Telegram?.WebApp?.ready?.();
      win.Telegram?.WebApp?.expand?.();
      win.Telegram?.WebApp?.setHeaderColor?.('#111316');
      win.Telegram?.WebApp?.setBackgroundColor?.('#F6F3EE');
    } catch {
      // noop
    }

    loadSyncConfig().then(setSyncConfig);
  }, []);

  const showToast = (kind: 'success' | 'error' | 'info', text: string) => {
    setStatusBanner({ kind, text });
    window.setTimeout(() => {
      setStatusBanner((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const commitLocal = (next: SiteContent, toastMessage?: string) => {
    const saved = saveLocalSiteContent(next);
    setContent(saved);
    onContentChange(saved);
    setHasPendingChanges(true);
    hapticLight();
    if (toastMessage) showToast('success', toastMessage);
  };

  const openPropertyEditor = (prop: Property) => {
    setEditingProp({ ...prop, images: [...prop.images], features: [...prop.features] });
    setFeaturesText(prop.features.join(', '));
    hapticLight();
  };

  const handleSaveProperty = () => {
    if (!editingProp) return;
    if (!editingProp.title.trim()) {
      showToast('error', 'Укажите название объекта.');
      return;
    }

    const updatedProp: Property = {
      ...editingProp,
      title: editingProp.title.trim(),
      subtitle: editingProp.subtitle.trim(),
      description: editingProp.description.trim(),
      priceLabel: formatPriceLabel(editingProp.price, editingProp.dealType),
      features: featuresText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      updatedAt: new Date().toISOString(),
    };

    const exists = content.properties.some((p) => p.id === updatedProp.id);
    const nextProperties = exists
      ? content.properties.map((p) => (p.id === updatedProp.id ? updatedProp : p))
      : [updatedProp, ...content.properties];

    commitLocal(
      { ...content, properties: nextProperties },
      exists
        ? 'Объект обновлён локально. Нажмите «Публикация», чтобы обновить сайт для всех.'
        : 'Объект добавлен локально. Нажмите «Публикация», чтобы выложить на сайт.'
    );
    setEditingProp(null);
  };

  const handleDeleteProperty = (id: string) => {
    const nextProperties = content.properties.filter((p) => p.id !== id);
    commitLocal({ ...content, properties: nextProperties }, 'Объект удалён из черновика.');
    setEditingProp(null);
  };

  const handlePropertyPhotosSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length || !editingProp) return;
    setUploadingImage(true);
    try {
      const compressed: string[] = [];
      for (const file of files) {
        const dataUrl = await compressImageFile(file, 1400, 0.84);
        compressed.push(dataUrl);
      }
      setEditingProp((prev) =>
        prev ? { ...prev, images: [...prev.images, ...compressed] } : prev
      );
      showToast('info', `Добавлено фото: ${compressed.length}. Не забудьте сохранить объект.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Ошибка загрузки фото.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleProfileImageUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    field: 'heroImage' | 'aboutPortrait'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const dataUrl = await compressImageFile(file, 1500, 0.86);
      commitLocal(
        {
          ...content,
          profile: { ...content.profile, [field]: dataUrl },
        },
        field === 'heroImage'
          ? 'Главное фото обновлено в предпросмотре!'
          : 'Фото риелтора обновлено в предпросмотре!'
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Не удалось обработать фото.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handlePublish = async () => {
    saveSyncConfig(syncConfig);
    setPublishing(true);
    setProgressText('Подключаюсь к GitHub...');
    try {
      const published = await publishContentToGitHub(
        content,
        syncConfig,
        (msg) => setProgressText(msg)
      );
      setContent(published);
      onContentChange(published);
      setHasPendingChanges(false);
      hapticLight();
      showToast(
        'success',
        'Готово! Фотографии и описания опубликованы в GitHub и обновятся на сайте.'
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Не удалось опубликовать изменения.'
      );
    } finally {
      setPublishing(false);
      setProgressText('');
    }
  };

  const liveSiteUrl = `https://${syncConfig.owner || DEFAULT_GITHUB_REPO.owner}.github.io/${syncConfig.repo || DEFAULT_GITHUB_REPO.repo}/`;

  return (
    <div className="min-h-screen bg-[#F6F3EE] pb-24 text-[#16181A]">
      {/* Шапка Mini App */}
      <header className="sticky top-0 z-30 border-b border-[#F5F2EC]/12 bg-[#111316] text-[#F5F2EC]">
        <div className="mx-auto flex max-w-[760px] items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center border border-[#B68D5E]/60 font-display text-base">
              ИМ
            </span>
            <div>
              <p className="text-sm font-semibold leading-tight">
                Редактор сайта
              </p>
              <p className="text-[11px] text-[#A6ABB3]">
                Telegram Mini App · {hasPendingChanges ? 'есть правки' : 'актуален'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#F5F2EC]/20 px-3.5 text-xs font-medium text-[#F5F2EC] transition-colors hover:border-[#B68D5E] hover:text-[#D8B68B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            На сайт
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[760px] px-4 py-5">
        {/* Уведомления */}
        {statusBanner && (
          <div
            role="status"
            className={`mb-4 flex items-start gap-2.5 border px-4 py-3 text-xs leading-relaxed ${
              statusBanner.kind === 'success'
                ? 'border-emerald-700/25 bg-emerald-50 text-emerald-900'
                : statusBanner.kind === 'error'
                  ? 'border-red-700/25 bg-red-50 text-red-900'
                  : 'border-[#B68D5E]/40 bg-[#FDFBF7] text-[#16181A]'
            }`}
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{statusBanner.text}</span>
          </div>
        )}

        {/* Вкладка 1: ОБЪЕКТЫ */}
        {tab === 'properties' && !editingProp && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-3xl font-medium">
                  Каталог объектов
                </h1>
                <p className="text-xs text-[#6E675C]">
                  Нажмите на объект, чтобы поменять фото, цену или описание
                </p>
              </div>
              <button
                type="button"
                onClick={() => openPropertyEditor(createEmptyProperty())}
                className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#111316] px-4 text-xs font-semibold text-[#F5F2EC] hover:bg-[#9B7448]"
              >
                <Plus className="h-4 w-4" />
                Добавить
              </button>
            </div>

            <div className="space-y-3">
              {content.properties.map((prop) => (
                <button
                  key={prop.id}
                  type="button"
                  onClick={() => openPropertyEditor(prop)}
                  className="flex w-full cursor-pointer items-center gap-3.5 border border-[#16181A]/10 bg-[#FDFBF7] p-3 text-left transition-colors hover:border-[#B68D5E]"
                >
                  <img
                    src={resolveAssetUrl(prop.images[0])}
                    alt={prop.title}
                    className="h-20 w-24 shrink-0 object-cover bg-[#ECE7DF]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.12em]">
                      <span className="text-[#9B7448]">{prop.city}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-semibold ${
                          prop.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-[#ECE7DF] text-[#555960]'
                        }`}
                      >
                        {prop.status === 'published' ? 'На сайте' : 'Черновик'}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold text-[#16181A]">
                      {prop.title}
                    </p>
                    <p className="mt-0.5 text-sm font-medium tabular-nums text-[#4E5259]">
                      {prop.priceLabel} · {prop.area} м²
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Редактор конкретного объекта */}
        {tab === 'properties' && editingProp && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setEditingProp(null)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#555960] hover:text-[#16181A]"
              >
                <ArrowLeft className="h-4 w-4" />
                К списку объектов
              </button>

              {content.properties.some((p) => p.id === editingProp.id) && (
                <button
                  type="button"
                  onClick={() => handleDeleteProperty(editingProp.id)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-red-700 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Удалить
                </button>
              )}
            </div>

            {/* Фотографии */}
            <section className="border border-[#16181A]/10 bg-[#FDFBF7] p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">Фотографии объекта</h2>
                <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-[#B68D5E] px-3.5 text-xs font-semibold text-[#111316] hover:bg-[#9B7448] hover:text-[#F5F2EC]">
                  {uploadingImage ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="h-3.5 w-3.5" />
                  )}
                  Загрузить фото
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePropertyPhotosSelected}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {editingProp.images.map((img, idx) => (
                  <div
                    key={`${idx}-${img.slice(-16)}`}
                    className="group relative overflow-hidden border border-[#16181A]/12 bg-[#ECE7DF]"
                  >
                    <img
                      src={resolveAssetUrl(img)}
                      alt={`Фото ${idx + 1}`}
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <div className="flex items-center justify-between gap-1 bg-[#111316]/90 px-2 py-1.5 text-[10px] text-[#F5F2EC]">
                      {idx === 0 ? (
                        <span className="inline-flex items-center gap-1 text-[#D8B68B]">
                          <Star className="h-3 w-3 fill-[#D8B68B]" />
                          Главное
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const reordered = [
                              img,
                              ...editingProp.images.filter((_, i) => i !== idx),
                            ];
                            setEditingProp({ ...editingProp, images: reordered });
                          }}
                          className="cursor-pointer underline-offset-2 hover:underline"
                        >
                          Сделать главным
                        </button>
                      )}
                      {editingProp.images.length > 1 && (
                        <button
                          type="button"
                          aria-label="Удалить фото"
                          onClick={() => {
                            setEditingProp({
                              ...editingProp,
                              images: editingProp.images.filter((_, i) => i !== idx),
                            });
                          }}
                          className="cursor-pointer text-red-300 hover:text-red-200"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Основные поля */}
            <section className="space-y-4 border border-[#16181A]/10 bg-[#FDFBF7] p-4">
              <h2 className="text-sm font-semibold">Описание и параметры</h2>

              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                  Название
                </label>
                <input
                  type="text"
                  value={editingProp.title}
                  onChange={(e) =>
                    setEditingProp({ ...editingProp, title: e.target.value })
                  }
                  className="min-h-[44px] w-full border border-[#16181A]/16 bg-white px-3 text-sm focus:border-[#B68D5E] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                  Полное описание
                </label>
                <textarea
                  rows={5}
                  value={editingProp.description}
                  onChange={(e) =>
                    setEditingProp({ ...editingProp, description: e.target.value })
                  }
                  className="w-full border border-[#16181A]/16 bg-white p-3 text-sm leading-relaxed focus:border-[#B68D5E] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                    Город
                  </label>
                  <select
                    value={editingProp.city}
                    onChange={(e) =>
                      setEditingProp({
                        ...editingProp,
                        city: e.target.value as City,
                      })
                    }
                    className="min-h-[44px] w-full border border-[#16181A]/16 bg-white px-3 text-sm"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                    Цена (₽)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingProp.price}
                    onChange={(e) =>
                      setEditingProp({
                        ...editingProp,
                        price: Number(e.target.value) || 0,
                      })
                    }
                    className="min-h-[44px] w-full border border-[#16181A]/16 bg-white px-3 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                    Сделка
                  </label>
                  <select
                    value={editingProp.dealType}
                    onChange={(e) =>
                      setEditingProp({
                        ...editingProp,
                        dealType: e.target.value as DealType,
                      })
                    }
                    className="min-h-[44px] w-full border border-[#16181A]/16 bg-white px-3 text-sm"
                  >
                    <option value="sale">Продажа</option>
                    <option value="rent">Аренда</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                    Тип
                  </label>
                  <select
                    value={editingProp.propertyType}
                    onChange={(e) =>
                      setEditingProp({
                        ...editingProp,
                        propertyType: e.target.value as PropertyType,
                      })
                    }
                    className="min-h-[44px] w-full border border-[#16181A]/16 bg-white px-3 text-sm"
                  >
                    <option value="apartment">Квартира</option>
                    <option value="house">Дом / коттедж</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                    Комнат
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editingProp.rooms}
                    onChange={(e) =>
                      setEditingProp({
                        ...editingProp,
                        rooms: Number(e.target.value) || 1,
                      })
                    }
                    className="min-h-[44px] w-full border border-[#16181A]/16 bg-white px-3 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                    Площадь м²
                  </label>
                  <input
                    type="number"
                    min={10}
                    value={editingProp.area}
                    onChange={(e) =>
                      setEditingProp({
                        ...editingProp,
                        area: Number(e.target.value) || 10,
                      })
                    }
                    className="min-h-[44px] w-full border border-[#16181A]/16 bg-white px-3 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                    Статус
                  </label>
                  <select
                    value={editingProp.status}
                    onChange={(e) =>
                      setEditingProp({
                        ...editingProp,
                        status: e.target.value as PropertyStatus,
                      })
                    }
                    className="min-h-[44px] w-full border border-[#16181A]/16 bg-white px-2 text-xs"
                  >
                    <option value="published">На сайте</option>
                    <option value="draft">Черновик</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                    Район
                  </label>
                  <input
                    type="text"
                    value={editingProp.district}
                    onChange={(e) =>
                      setEditingProp({ ...editingProp, district: e.target.value })
                    }
                    className="min-h-[44px] w-full border border-[#16181A]/16 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                    Адрес
                  </label>
                  <input
                    type="text"
                    value={editingProp.address}
                    onChange={(e) =>
                      setEditingProp({ ...editingProp, address: e.target.value })
                    }
                    className="min-h-[44px] w-full border border-[#16181A]/16 bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                  Преимущества (через запятую)
                </label>
                <input
                  type="text"
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  className="min-h-[44px] w-full border border-[#16181A]/16 bg-white px-3 text-sm"
                />
              </div>

              <button
                type="button"
                onClick={handleSaveProperty}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#111316] px-6 text-sm font-semibold text-[#F5F2EC] hover:bg-[#9B7448]"
              >
                <Save className="h-4 w-4" />
                Сохранить объект
              </button>
            </section>
          </div>
        )}

        {/* Вкладка 2: ПРОФИЛЬ И ФОТО */}
        {tab === 'profile' && (
          <div className="space-y-4">
            <div>
              <h1 className="font-display text-3xl font-medium">
                Фото и описания сайта
              </h1>
              <p className="text-xs text-[#6E675C]">
                Меняйте главное фото, портрет риелтора, тексты и контакты
              </p>
            </div>

            {/* Фото Hero + Портрет */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="border border-[#16181A]/10 bg-[#FDFBF7] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#9B7448]">
                  Главное фото (Hero)
                </p>
                <div className="mt-3 aspect-[16/10] overflow-hidden bg-[#ECE7DF]">
                  <img
                    src={resolveAssetUrl(content.profile.heroImage)}
                    alt="Главное фото"
                    className="h-full w-full object-cover"
                  />
                </div>
                <label className="mt-3 flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#B68D5E] text-xs font-semibold text-[#111316] hover:bg-[#9B7448] hover:text-[#F5F2EC]">
                  <ImagePlus className="h-4 w-4" />
                  Заменить главное фото
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleProfileImageUpload(e, 'heroImage')}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="border border-[#16181A]/10 bg-[#FDFBF7] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#9B7448]">
                  Фото риелтора (Обо мне)
                </p>
                <div className="mt-3 aspect-[16/10] overflow-hidden bg-[#ECE7DF]">
                  <img
                    src={resolveAssetUrl(content.profile.aboutPortrait)}
                    alt="Портрет риелтора"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <label className="mt-3 flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#B68D5E] text-xs font-semibold text-[#111316] hover:bg-[#9B7448] hover:text-[#F5F2EC]">
                  <ImagePlus className="h-4 w-4" />
                  Заменить портрет
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleProfileImageUpload(e, 'aboutPortrait')}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {/* Тексты */}
            <div className="space-y-4 border border-[#16181A]/10 bg-[#FDFBF7] p-4">
              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                  Описание на первом экране
                </label>
                <textarea
                  rows={3}
                  value={content.profile.heroSubtitle}
                  onChange={(e) =>
                    commitLocal({
                      ...content,
                      profile: { ...content.profile, heroSubtitle: e.target.value },
                    })
                  }
                  className="w-full border border-[#16181A]/16 bg-white p-3 text-sm leading-relaxed"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                  Блок «Обо мне» — абзац 1
                </label>
                <textarea
                  rows={3}
                  value={content.profile.aboutParagraph1}
                  onChange={(e) =>
                    commitLocal({
                      ...content,
                      profile: {
                        ...content.profile,
                        aboutParagraph1: e.target.value,
                      },
                    })
                  }
                  className="w-full border border-[#16181A]/16 bg-white p-3 text-sm leading-relaxed"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                  Блок «Обо мне» — абзац 2
                </label>
                <textarea
                  rows={3}
                  value={content.profile.aboutParagraph2}
                  onChange={(e) =>
                    commitLocal({
                      ...content,
                      profile: {
                        ...content.profile,
                        aboutParagraph2: e.target.value,
                      },
                    })
                  }
                  className="w-full border border-[#16181A]/16 bg-white p-3 text-sm leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                    Телефон (отображение)
                  </label>
                  <input
                    type="text"
                    value={content.profile.phoneDisplay}
                    onChange={(e) =>
                      commitLocal({
                        ...content,
                        profile: {
                          ...content.profile,
                          phoneDisplay: e.target.value,
                          phoneRaw: e.target.value.replace(/[^\d+]/g, ''),
                        },
                      })
                    }
                    placeholder="+7 (900) 000-00-00"
                    className="min-h-[44px] w-full border border-[#16181A]/16 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                    Telegram username
                  </label>
                  <input
                    type="text"
                    value={content.profile.telegramUsername}
                    onChange={(e) =>
                      commitLocal({
                        ...content,
                        profile: {
                          ...content.profile,
                          telegramUsername: e.target.value,
                        },
                      })
                    }
                    placeholder="@irina_realty"
                    className="min-h-[44px] w-full border border-[#16181A]/16 bg-white px-3 text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Вкладка 3: ПУБЛИКАЦИЯ */}
        {tab === 'publish' && (
          <div className="space-y-4">
            <div>
              <h1 className="font-display text-3xl font-medium">
                Публикация на сайт
              </h1>
              <p className="text-xs text-[#6E675C]">
                Все правки автоматически сохраняются напрямую в ваш GitHub-репозиторий
              </p>
            </div>

            <div className="border border-[#16181A]/10 bg-[#FDFBF7] p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                    GitHub owner
                  </label>
                  <input
                    type="text"
                    value={syncConfig.owner}
                    onChange={(e) =>
                      setSyncConfig({ ...syncConfig, owner: e.target.value })
                    }
                    className="min-h-[42px] w-full border border-[#16181A]/16 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                    Репозиторий
                  </label>
                  <input
                    type="text"
                    value={syncConfig.repo}
                    onChange={(e) =>
                      setSyncConfig({ ...syncConfig, repo: e.target.value })
                    }
                    className="min-h-[42px] w-full border border-[#16181A]/16 bg-white px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#6E675C]">
                  GitHub Token (Fine-Grained PAT, права: Contents Read & Write)
                </label>
                <div className="flex items-center border border-[#16181A]/16 bg-white">
                  <input
                    type={showToken ? 'text' : 'password'}
                    value={syncConfig.token}
                    onChange={(e) =>
                      setSyncConfig({ ...syncConfig, token: e.target.value })
                    }
                    placeholder="github_pat_..."
                    className="min-h-[44px] flex-1 bg-transparent px-3 text-sm focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Показать/скрыть токен"
                    onClick={() => setShowToken((v) => !v)}
                    className="px-3 text-[#6E675C] hover:text-[#16181A]"
                  >
                    {showToken ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#6E675C]">
                  Токен хранится только локально в вашем Telegram CloudStorage и не попадает в публичный код сайта.
                </p>
              </div>

              <button
                type="button"
                disabled={publishing}
                onClick={handlePublish}
                className="flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#B68D5E] px-6 text-sm font-semibold text-[#111316] transition-colors hover:bg-[#9B7448] hover:text-[#F5F2EC] disabled:opacity-60"
              >
                {publishing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {progressText || 'Публикация...'}
                  </>
                ) : (
                  <>
                    <CloudUpload className="h-4 w-4" />
                    Опубликовать изменения на сайт
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#16181A]/10 pt-3 text-xs">
                <a
                  href={liveSiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#9B7448] hover:underline"
                >
                  Открыть публичный сайт
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    clearLocalSiteContent();
                    setHasPendingChanges(false);
                    showToast('info', 'Локальный черновик сброшен.');
                    window.location.reload();
                  }}
                  className="cursor-pointer text-[#6E675C] hover:text-[#16181A]"
                >
                  Сбросить локальный черновик
                </button>
              </div>
            </div>

            <div className="border border-[#16181A]/10 bg-[#ECE7DF]/70 p-4 text-xs leading-relaxed text-[#4E5259]">
              <p className="font-semibold text-[#16181A]">
                Как получить токен за 1 минуту:
              </p>
              <ol className="mt-2 list-decimal space-y-1 pl-4">
                <li>
                  Откройте GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens.
                </li>
                <li>
                  Выберите репозиторий <code>{syncConfig.repo}</code> и дайте разрешение <strong>Contents: Read and write</strong>.
                </li>
                <li>Вставьте токен выше — дальше обновлять фото и описания можно в пару нажатий прямо из Telegram.</li>
              </ol>
            </div>
          </div>
        )}
      </main>

      {/* Нижняя панель вкладок Mini App */}
      <nav
        aria-label="Навигация редактора"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#16181A]/12 bg-[#FDFBF7]/95 backdrop-blur-md"
      >
        <div className="mx-auto grid max-w-[760px] grid-cols-3">
          {(
            [
              { id: 'properties', label: 'Объекты', icon: Building2 },
              { id: 'profile', label: 'Профиль и фото', icon: UserRound },
              { id: 'publish', label: 'Публикация', icon: CloudUpload },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  if (item.id !== 'properties') setEditingProp(null);
                  hapticLight();
                }}
                className={`flex min-h-[60px] cursor-pointer flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                  active ? 'text-[#9B7448]' : 'text-[#6E675C] hover:text-[#16181A]'
                }`}
              >
                <span className="relative">
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.1 : 1.7} />
                  {item.id === 'publish' && hasPendingChanges && (
                    <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#B68D5E]" />
                  )}
                </span>
                <span>{item.label}</span>
                {active && <Check className="sr-only" />}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
