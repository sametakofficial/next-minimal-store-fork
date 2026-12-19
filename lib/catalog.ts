import { palette, products, type Product } from '@/lib/products';

export const PHONE = '0212 923 47 56';
export const PHONE_HREF = 'tel:+902129234756';

export type Tur = 'tum' | 'hali' | 'yolluk';
export type Mode = '' | 'renk' | 'marka' | 'ebat';
export type FilterKey = 'renk' | 'marka' | 'seri' | 'ebat' | 'ton';

// Everything the list shows is one state on one page; it lives in the query string.
export interface ListState {
  tur: Tur;
  g: Mode;
  renk: string;
  marka: string;
  seri: string;
  ebat: string;
  ton: string;
  q: string;
  sira: '' | 'yeni' | 'fiyat' | 'ad';
}

export const EMPTY: ListState = {
  tur: 'tum',
  g: '',
  renk: '',
  marka: '',
  seri: '',
  ebat: '',
  ton: '',
  q: '',
  sira: '',
};

export const FILTER_KEYS: FilterKey[] = ['renk', 'marka', 'seri', 'ebat', 'ton'];

export const TURS: { k: Tur; n: string; f: (p: Product) => boolean }[] = [
  { k: 'tum', n: 'Tümü', f: () => true },
  { k: 'hali', n: 'Halılar', f: (p) => p.type === 'hali' },
  { k: 'yolluk', n: 'Yolluklar', f: (p) => p.type !== 'hali' },
];

const COLOR_ORDER = ['Beyaz', 'Krem', 'Bej', 'Kahve', 'Gri', 'Kırmızı', 'Mavi', 'Mor', 'Renkli'];
const SIZE_ORDER = ['Küçük', 'Orta', 'Büyük', 'Metreyle kesim', 'Diğer'];

export const typeName = (p: Product) =>
  p.type === 'hali' ? 'Halı' : p.type === 'rulo' ? 'Rulo yolluk' : 'Shaggy yolluk';

export const subline = (p: Product) =>
  p.type === 'hali' ? [p.brand, p.series].filter(Boolean).join(' · ') || 'Halı' : typeName(p);

export const swatchCss = (c: string) =>
  palette[c] === 'conic'
    ? 'conic-gradient(#9b2f35,#d9c6a5,#5f86a8,#8a6fa6,#9b2f35)'
    : palette[c];

export const money = (n: number) =>
  n.toLocaleString('tr-TR', { maximumFractionDigits: 0 }) + ' ₺';

export const discount = (p: Product) =>
  p.compare && p.compare > p.price ? Math.round((1 - p.price / p.compare) * 100) : 0;

export const modesFor = (tur: Tur): [Mode, string][] => [
  ['', 'Hepsi'],
  ['renk', 'Renk'],
  ['marka', tur === 'yolluk' ? 'Tür' : 'Marka'],
  ...(tur === 'yolluk' ? [] : ([['ebat', 'Ebat']] as [Mode, string][])),
];

export const groupKey = {
  renk: (p: Product) => p.colors[0],
  marka: (p: Product) => (p.type === 'hali' ? p.brand || 'Diğer halılar' : typeName(p)),
  ebat: (p: Product) => p.sizeGroup || (p.unit === 'm2' ? 'Metreyle kesim' : 'Diğer'),
};

const hslCache = new Map<string, [number, number, number]>();
function hsl(p: Product): [number, number, number] {
  const hit = hslCache.get(p.id);
  if (hit) return hit;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(p.swatch.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  const d = mx - mn;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const h = !d
    ? 0
    : mx === r
      ? 60 * (((g - b) / d) % 6)
      : mx === g
        ? 60 * ((b - r) / d + 2)
        : 60 * ((r - g) / d + 4);
  const out: [number, number, number] = [(h + 360) % 360, s, l];
  hslCache.set(p.id, out);
  return out;
}

// Theme banners on the main list are tone filters.
export const TONES: { k: string; n: string; d: string; f: (p: Product) => boolean }[] = [
  {
    k: 'acik',
    n: 'Açık renkliler',
    d: 'Beyaz, krem, bej zemin',
    f: (p) =>
      ['Beyaz', 'Krem', 'Bej'].includes(p.colors[0]) &&
      !p.colors.some((c) => ['Kahve', 'Kırmızı', 'Mor'].includes(c)),
  },
  {
    k: 'sari',
    n: 'Sarımsı, sıcak tonlar',
    d: 'Altın-bej, bal rengi',
    f: (p) => {
      const [h, s, l] = hsl(p);
      return h >= 22 && h <= 40 && s >= 0.26 && l >= 0.6;
    },
  },
  {
    k: 'koyu',
    n: 'Koyu renkliler',
    d: 'Kahve, bordo, mor',
    f: (p) => hsl(p)[2] < 0.5 || ['Kahve', 'Kırmızı', 'Mor'].includes(p.colors[0]),
  },
  { k: 'gri', n: 'Gri tonlar', d: 'Soğuk, modern', f: (p) => p.colors.includes('Gri') },
];

const has: Record<FilterKey, (p: Product, v: string) => boolean> = {
  renk: (p, v) => p.colors.includes(v),
  marka: (p, v) => groupKey.marka(p) === v,
  seri: (p, v) => p.series === v,
  ebat: (p, v) => groupKey.ebat(p) === v,
  ton: (p, v) => TONES.find((t) => t.k === v)?.f(p) ?? true,
};

const fold = (s: string) =>
  s
    .toLocaleLowerCase('tr')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ı/g, 'i');

const hayCache = new Map<string, string>();
const hay = (p: Product) => {
  let h = hayCache.get(p.id);
  if (!h) {
    h = fold([p.name, p.brand, p.series, p.code, p.color, p.dimensions, typeName(p), ...p.colors].filter(Boolean).join(' '));
    hayCache.set(p.id, h);
  }
  return h;
};
const matches = (p: Product, q: string) =>
  !q || fold(q).split(/\s+/).filter(Boolean).every((w) => hay(p).includes(w));

export const isFiltered = (st: ListState) => !!st.q || FILTER_KEYS.some((k) => st[k]);

/** Products for a state; `skip` ignores one filter (used to count a mode's options). */
export function filterProducts(st: ListState, skip?: FilterKey): Product[] {
  const tur = TURS.find((t) => t.k === st.tur) ?? TURS[0];
  return products.filter(
    (p) =>
      tur.f(p) &&
      matches(p, st.q) &&
      FILTER_KEYS.every(
        (k) => k === skip || (k === 'seri' && skip === 'marka') || !st[k] || has[k](p, st[k]),
      ),
  );
}

export function sortProducts(list: Product[], sira: ListState['sira']): Product[] {
  const a = list.slice();
  if (sira === 'ad') a.sort((x, y) => x.name.localeCompare(y.name, 'tr'));
  else if (sira === 'yeni') a.sort((x, y) => y.created.localeCompare(x.created));
  else if (sira === 'fiyat') a.sort((x, y) => x.price - y.price);
  else
    a.sort(
      (x, y) =>
        (x.type === 'hali' ? 0 : 1) - (y.type === 'hali' ? 0 : 1) ||
        (y.compare ? 1 : 0) - (x.compare ? 1 : 0) ||
        x.name.localeCompare(y.name, 'tr'),
    );
  return a;
}

export function orderOf(k: Exclude<Mode, ''>, vals: string[]): string[] {
  if (k === 'renk')
    return COLOR_ORDER.filter((c) => vals.includes(c)).concat(vals.filter((c) => !COLOR_ORDER.includes(c)));
  if (k === 'ebat') return SIZE_ORDER.filter((c) => vals.includes(c));
  const last = (v: string) => (/^(Diğer|Rulo|Shaggy)/.test(v) ? 1 : 0);
  return vals.sort((a, b) => last(a) - last(b) || a.localeCompare(b, 'tr'));
}

export function stateFromSearch(search: string): ListState {
  const q = new URLSearchParams(search);
  const st = { ...EMPTY };
  for (const k of Object.keys(EMPTY) as (keyof ListState)[]) {
    const v = q.get(k);
    if (v) (st as Record<string, string>)[k] = v;
  }
  if (!TURS.some((t) => t.k === st.tur)) st.tur = 'tum';
  if (!modesFor(st.tur).some(([m]) => m === st.g)) st.g = '';
  return st;
}

export function searchFor(st: ListState): string {
  const q = new URLSearchParams();
  for (const k of Object.keys(EMPTY) as (keyof ListState)[]) {
    if (st[k] && st[k] !== EMPTY[k]) q.set(k, st[k]);
  }
  const s = q.toString();
  return s ? `?${s}` : '';
}

export const tonName = (k: string) => TONES.find((t) => t.k === k)?.n ?? k;
