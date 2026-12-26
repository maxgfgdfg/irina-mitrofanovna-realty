import { INITIAL_PROPERTIES } from '../data/properties';
import { REALTOR_CONFIG } from '../config/realtor';
import type {
  GitHubSyncConfig,
  Property,
  SiteContent,
  SiteProfile,
} from '../types/property';
import { resolveAssetUrl } from '../utils/assets';

export const DEFAULT_GITHUB_REPO = {
  owner: 'maxgfgdfg',
  repo: 'irina-mitrofanovna-realty',
  branch: 'main',
} as const;

const CONTENT_STORAGE_KEY = 'realtor_site_content_v2';
const SYNC_CONFIG_STORAGE_KEY = 'realtor_tg_github_sync_v1';
const REMOTE_CONTENT_URL = `https://raw.githubusercontent.com/${DEFAULT_GITHUB_REPO.owner}/${DEFAULT_GITHUB_REPO.repo}/${DEFAULT_GITHUB_REPO.branch}/public/data/site-content.json`;

export const DEFAULT_PROFILE: SiteProfile = {
  name: REALTOR_CONFIG.name,
  role: REALTOR_CONFIG.role,
  heroTitle: 'Недвижимость,',
  heroAccent: 'в которой',
  heroTitleEnd: 'хочется жить',
  heroSubtitle:
    'Частный риелтор Ирина Митрофановна. Помогаю купить, продать или арендовать квартиру и загородный дом — спокойно, прозрачно и с личным сопровождением на каждом этапе сделки.',
  heroImage: 'images/hero-residence.jpg',
  aboutPortrait: 'images/realtor-portrait.jpg',
  aboutParagraph1:
    'Меня зовут Ирина Митрофановна. Я работаю частным риелтором в Зеленодольске, Казани и Волжске — сопровождаю сделки так, чтобы покупка, продажа или аренда жилья проходили без суеты, скрытых нюансов и лишнего стресса.',
  aboutParagraph2:
    'Недвижимость — это всегда важное жизненное решение и серьёзный бюджет. Поэтому я не работаю «на поток»: лично выезжаю на просмотры, вникаю в задачу семьи, заранее отсеиваю слабые предложения и веду переговоры от первого звонка до передачи ключей.',
  phoneDisplay: REALTOR_CONFIG.phoneDisplay,
  phoneRaw: REALTOR_CONFIG.phoneRaw,
  telegramUsername: REALTOR_CONFIG.telegramUsername,
  workingHours: REALTOR_CONFIG.workingHours,
  responseTime: REALTOR_CONFIG.responseTime,
};

function normalizeImagePath(path: string): string {
  if (!path) return path;
  if (path.startsWith('/images/')) return path.slice(1);
  return path;
}

export function getDefaultSiteContent(): SiteContent {
  const properties: Property[] = INITIAL_PROPERTIES.map((prop) => ({
    ...prop,
    images: prop.images.map(normalizeImagePath),
  }));
  return {
    version: 2,
    updatedAt: '2026-12-26T00:00:00.000Z',
    profile: { ...DEFAULT_PROFILE },
    properties,
  };
}

function isValidSiteContent(value: unknown): value is SiteContent {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<SiteContent>;
  return (
    typeof candidate.updatedAt === 'string' &&
    Boolean(candidate.profile && typeof candidate.profile === 'object') &&
    Array.isArray(candidate.properties)
  );
}

export function readLocalSiteContent(): SiteContent | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONTENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return isValidSiteContent(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveLocalSiteContent(content: SiteContent): SiteContent {
  const stamped: SiteContent = {
    ...content,
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(stamped));
    } catch {
      // Безопасно пропускаем ошибки квоты localStorage (например, при больших фото)
    }
  }
  return stamped;
}

export function clearLocalSiteContent(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(CONTENT_STORAGE_KEY);
  } catch {
    // noop
  }
}

function getTimestamp(iso?: string): number {
  if (!iso) return 0;
  const parsed = Date.parse(iso);
  return Number.isNaN(parsed) ? 0 : parsed;
}

/**
 * Загружает актуальный контент сайта:
 * 1. Проверяет локальное хранилище (мгновенный предпросмотр правок из Mini App).
 * 2. Запрашивает свежий JSON напрямую с GitHub (после публикации правки видны всем).
 * 3. Резервно читает bundled `data/site-content.json` или встроенные данные.
 */
export async function loadLiveSiteContent(): Promise<SiteContent> {
  const fallback = getDefaultSiteContent();
  const local = readLocalSiteContent();
  let remote: SiteContent | null = null;

  const isLocalHost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1');

  const urls = isLocalHost
    ? [resolveAssetUrl('data/site-content.json'), `${REMOTE_CONTENT_URL}?t=${Date.now()}`]
    : [`${REMOTE_CONTENT_URL}?t=${Date.now()}`, resolveAssetUrl('data/site-content.json')];

  for (const url of urls) {
    try {
      const response = await fetch(url, { cache: 'no-store' });
      if (!response.ok) continue;
      const data = (await response.json()) as unknown;
      if (isValidSiteContent(data)) {
        remote = data;
        break;
      }
    } catch {
      // Пробуем следующий источник
    }
  }

  const candidates = [fallback, remote, local].filter(
    (item): item is SiteContent => item !== null
  );
  candidates.sort((a, b) => getTimestamp(b.updatedAt) - getTimestamp(a.updatedAt));
  return candidates[0] ?? fallback;
}

/**
 * Сжимает выбранное фото в браузере (JPEG) для быстрой загрузки и публикации.
 */
export function compressImageFile(
  file: File,
  maxDim = 1400,
  quality = 0.84
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.onload = () => {
      const src = reader.result as string;
      const img = new Image();
      img.onerror = () => reject(new Error('Не удалось декодировать изображение'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D недоступен'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

function getTelegramCloudStorage() {
  const win = window as unknown as {
    Telegram?: {
      WebApp?: {
        CloudStorage?: {
          getItem: (key: string, cb: (err: Error | null, val?: string) => void) => void;
          setItem: (key: string, val: string, cb?: (err: Error | null) => void) => void;
        };
      };
    };
  };
  return win.Telegram?.WebApp?.CloudStorage ?? null;
}

export function loadSyncConfig(): Promise<GitHubSyncConfig> {
  const defaults: GitHubSyncConfig = {
    owner: DEFAULT_GITHUB_REPO.owner,
    repo: DEFAULT_GITHUB_REPO.repo,
    branch: DEFAULT_GITHUB_REPO.branch,
    token: '',
  };

  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(defaults);
      return;
    }

    const fromLocal = () => {
      try {
        const raw = window.localStorage.getItem(SYNC_CONFIG_STORAGE_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw) as Partial<GitHubSyncConfig>;
        return { ...defaults, ...parsed };
      } catch {
        return defaults;
      }
    };

    const cloud = getTelegramCloudStorage();
    if (!cloud) {
      resolve(fromLocal());
      return;
    }

    cloud.getItem(SYNC_CONFIG_STORAGE_KEY, (err, value) => {
      if (!err && value) {
        try {
          const parsed = JSON.parse(value) as Partial<GitHubSyncConfig>;
          resolve({ ...defaults, ...parsed });
          return;
        } catch {
          // fallback ниже
        }
      }
      resolve(fromLocal());
    });
  });
}

export function saveSyncConfig(config: GitHubSyncConfig): void {
  if (typeof window === 'undefined') return;
  const serialized = JSON.stringify(config);
  try {
    window.localStorage.setItem(SYNC_CONFIG_STORAGE_KEY, serialized);
  } catch {
    // noop
  }
  const cloud = getTelegramCloudStorage();
  if (cloud) {
    try {
      cloud.setItem(SYNC_CONFIG_STORAGE_KEY, serialized);
    } catch {
      // noop
    }
  }
}

function base64FromUtf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function githubRequest<T>(
  url: string,
  token: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = `GitHub API (${response.status})`;
    try {
      const errBody = (await response.json()) as { message?: string };
      if (errBody.message) message += `: ${errBody.message}`;
    } catch {
      // ignore parse error
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

async function uploadDataUrlImage(
  dataUrl: string,
  config: GitHubSyncConfig,
  prefix: string
): Promise<string> {
  const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/.exec(dataUrl);
  if (!match) return dataUrl;

  const mime = match[1];
  const base64Body = match[2];
  const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 32);
  const fileName = `${safePrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
  const repoPath = `public/images/uploads/${fileName}`;

  const url = `https://api.github.com/repos/${config.owner}/${config.repo}/contents/${repoPath}`;
  await githubRequest(url, config.token, {
    method: 'PUT',
    body: JSON.stringify({
      message: `chore(media): upload ${fileName} via Telegram Mini App`,
      content: base64Body,
      branch: config.branch,
    }),
  });

  return `https://raw.githubusercontent.com/${config.owner}/${config.repo}/${config.branch}/${repoPath}`;
}

/**
 * Публикует изменения фото, описаний и каталога напрямую в репозиторий GitHub.
 * Новые фото загружаются в `public/images/uploads/`, а затем обновляется `public/data/site-content.json`.
 */
export async function publishContentToGitHub(
  content: SiteContent,
  config: GitHubSyncConfig,
  onProgress?: (msg: string) => void
): Promise<SiteContent> {
  const token = config.token.trim();
  if (!token) {
    throw new Error('Укажите GitHub Token (PAT) для публикации изменений на сайт.');
  }

  const cleanConfig: GitHubSyncConfig = {
    owner: config.owner.trim(),
    repo: config.repo.trim(),
    branch: config.branch.trim() || 'main',
    token,
  };

  onProgress?.('Проверяю новые фотографии...');

  const nextProfile: SiteProfile = { ...content.profile };
  if (nextProfile.heroImage.startsWith('data:image/')) {
    onProgress?.('Загружаю главное фото на GitHub...');
    nextProfile.heroImage = await uploadDataUrlImage(
      nextProfile.heroImage,
      cleanConfig,
      'hero'
    );
  }
  if (nextProfile.aboutPortrait.startsWith('data:image/')) {
    onProgress?.('Загружаю фото риелтора на GitHub...');
    nextProfile.aboutPortrait = await uploadDataUrlImage(
      nextProfile.aboutPortrait,
      cleanConfig,
      'portrait'
    );
  }

  const nextProperties: Property[] = [];
  for (let i = 0; i < content.properties.length; i++) {
    const prop = content.properties[i];
    const nextImages: string[] = [];
    for (let j = 0; j < prop.images.length; j++) {
      const img = prop.images[j];
      if (img.startsWith('data:image/')) {
        onProgress?.(`Загружаю фото объекта «${prop.title}» (${j + 1})...`);
        const uploadedUrl = await uploadDataUrlImage(img, cleanConfig, prop.id);
        nextImages.push(uploadedUrl);
      } else {
        nextImages.push(img);
      }
    }
    nextProperties.push({
      ...prop,
      images: nextImages,
    });
  }

  const finalContent: SiteContent = {
    version: 2,
    updatedAt: new Date().toISOString(),
    profile: nextProfile,
    properties: nextProperties,
  };

  const jsonPath = 'public/data/site-content.json';
  const apiUrl = `https://api.github.com/repos/${cleanConfig.owner}/${cleanConfig.repo}/contents/${jsonPath}`;

  onProgress?.('Получаю текущую версию каталога...');
  let existingSha: string | undefined;
  try {
    const current = await githubRequest<{ sha: string }>(
      `${apiUrl}?ref=${encodeURIComponent(cleanConfig.branch)}`,
      cleanConfig.token
    );
    existingSha = current.sha;
  } catch {
    // Файл мог ещё не существовать — создаём заново
  }

  onProgress?.('Сохраняю описания и фотографии на сайт...');
  const payload = JSON.stringify(finalContent, null, 2) + '\n';
  await githubRequest(apiUrl, cleanConfig.token, {
    method: 'PUT',
    body: JSON.stringify({
      message: 'chore(content): update photos and descriptions via Telegram Mini App',
      content: base64FromUtf8(payload),
      branch: cleanConfig.branch,
      ...(existingSha ? { sha: existingSha } : {}),
    }),
  });

  saveLocalSiteContent(finalContent);
  return finalContent;
}
