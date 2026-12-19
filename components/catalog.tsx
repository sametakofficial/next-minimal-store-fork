'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import { ProductImage } from '@/components/product-image';
import { imageUrl, products, type Product } from '@/lib/products';
import {
  EMPTY,
  FILTER_KEYS,
  TONES,
  TURS,
  discount,
  filterProducts,
  groupKey,
  isFiltered,
  modesFor,
  money,
  orderOf,
  sortProducts,
  swatchCss,
  tonName,
  type FilterKey,
  type ListState,
  type Mode,
  type Tur,
} from '@/lib/catalog';

interface CatalogProps {
  st: ListState;
  morph: boolean;
  onChange: (st: ListState) => void;
  onProductClick: (product: Product) => void;
}

const Dot = ({ color }: { color: string }) => (
  <i
    className="inline-block size-3 shrink-0 rounded-full border border-black/15"
    style={{ background: swatchCss(color) }}
  />
);

export function TurTabs({ st, onChange }: { st: ListState | null; onChange: (tur: Tur) => void }) {
  return (
    <div className="flex items-center gap-2.5 min-[360px]:gap-3 sm:gap-6 font-mono text-xs sm:text-sm uppercase">
      {TURS.map((t) => (
        <button
          key={t.k}
          onClick={() => onChange(t.k)}
          className={`py-3 transition-opacity ${
            st?.tur === t.k ? 'underline underline-offset-8' : 'opacity-50 hover:opacity-100'
          }`}
        >
          {t.n}
        </button>
      ))}
    </div>
  );
}

function ProductCard({
  product,
  priority,
  morph,
  onClick,
}: {
  product: Product;
  priority: boolean;
  morph: boolean;
  onClick: () => void;
}) {
  const off = discount(product);
  return (
    <div className="group cursor-pointer" onClick={onClick}>
      <ProductImage
        product={product}
        priority={priority}
        layoutId={morph ? `product-image-${product.id}` : undefined}
      />
      <p className="font-medium text-center font-mono uppercase text-xs leading-snug line-clamp-2">
        {product.name}
      </p>
      <p className="text-center font-mono text-xs mt-1">
        {money(product.price)}
        {product.unit === 'm2' && ' / M²'}
        {off > 0 && (
          <span className="ml-2 text-muted-foreground line-through">{money(product.compare!)}</span>
        )}
      </p>
    </div>
  );
}

function Grid({
  list,
  firstPriority,
  morph,
  onProductClick,
}: {
  list: Product[];
  firstPriority: number;
  morph: boolean;
  onProductClick: (p: Product) => void;
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-5 gap-y-12">
      {list.map((product, i) => (
        <ProductCard
          key={product.id}
          product={product}
          priority={i < firstPriority}
          morph={morph}
          onClick={() => onProductClick(product)}
        />
      ))}
    </div>
  );
}

function CategoryBanners({ onChange }: { onChange: (st: ListState) => void }) {
  const hali = products.filter((p) => p.type === 'hali');
  const pick = (id: string, fallback: (p: Product) => boolean) =>
    products.find((p) => p.id === id) ?? products.find(fallback)!;
  const banners: { n: string; d: string; p: Product; go: () => void }[] = [
    {
      n: 'Yolluklar',
      d: `${products.length - hali.length} model · metreyle kesim`,
      p: pick('bej-kahve-cerceveli-rulo-yolluk', (p) => p.type !== 'hali'),
      go: () => onChange({ ...EMPTY, tur: 'yolluk' }),
    },
    {
      n: 'Halılar',
      d: `${hali.length} model · ${new Set(hali.map((p) => p.brand).filter(Boolean)).size} marka`,
      p: pick('sehzade-cesme-1212-kemik-mavi-hali-160x235', (p) => p.type === 'hali'),
      go: () => onChange({ ...EMPTY, tur: 'hali' }),
    },
    {
      n: 'Tümü',
      d: `${products.length} model`,
      p: pick('gumussuyu-millennium-plus-m503-hali', (p) => p.type === 'hali'),
      go: () => document.getElementById('liste')?.scrollIntoView({ behavior: 'smooth' }),
    },
  ];
  return (
    <section className="grid grid-cols-3 gap-2 sm:gap-5 pb-10">
      {banners.map((b) => (
        <button key={b.n} onClick={b.go} className="group text-left">
          <div className="relative aspect-square sm:aspect-[16/10] overflow-hidden bg-neutral-100">
            <Image
              src={imageUrl(b.p, 'oda', 'l')}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, 33vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              loading="eager"
            />
          </div>
          <div className="flex items-baseline justify-between pt-2 sm:pt-3 font-mono uppercase">
            <span className="text-xs sm:text-sm font-medium">{b.n} →</span>
            <span className="hidden sm:inline text-xs text-muted-foreground">{b.d}</span>
          </div>
        </button>
      ))}
    </section>
  );
}

function ToneBanners({ st, list, onChange }: { st: ListState; list: Product[]; onChange: (st: ListState) => void }) {
  const tones = TONES.map((t) => ({ t, l: list.filter(t.f) })).filter((o) => o.l.length >= 2);
  if (!tones.length) return null;
  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-5 my-16">
      {tones.map(({ t, l }) => (
        <button key={t.k} onClick={() => onChange({ ...st, ton: t.k })} className="group text-left">
          <div className="grid grid-cols-3 gap-1 bg-neutral-50 p-3">
            {l.slice(0, 3).map((p) => (
              <div key={p.id} className="relative aspect-[3/4]">
                <Image
                  src={imageUrl(p, 'ana', 's')}
                  alt=""
                  fill
                  sizes="10vw"
                  className="object-contain transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            ))}
          </div>
          <p className="pt-3 font-mono uppercase text-sm font-medium">{t.n} →</p>
          <p className="font-mono uppercase text-xs text-muted-foreground">
            {t.d} · {l.length} model
          </p>
        </button>
      ))}
    </section>
  );
}

export function Catalog({ st, morph, onChange, onProductClick }: CatalogProps) {
  const list = sortProducts(filterProducts(st), st.sira);
  const g = st.g;
  const set = (patch: Partial<ListState>) => onChange({ ...st, ...patch });

  // Options of the active "Göz at" mode, counted without that mode's own filter.
  let options: { v: string; n: number }[] = [];
  let series: { v: string; n: number }[] = [];
  if (g) {
    const cnt: Record<string, number> = {};
    for (const p of filterProducts(st, g as FilterKey))
      for (const v of g === 'renk' ? p.colors : [groupKey[g](p)]) cnt[v] = (cnt[v] || 0) + 1;
    const vals = orderOf(g, Object.keys(cnt));
    if (st[g] && !vals.includes(st[g])) vals.push(st[g]);
    options = vals.map((v) => ({ v, n: cnt[v] || 0 }));
    if (g === 'marka' && st.marka) {
      const sc: Record<string, number> = {};
      for (const p of filterProducts({ ...st, seri: '' })) if (p.series) sc[p.series] = (sc[p.series] || 0) + 1;
      series = Object.keys(sc)
        .sort((a, b) => a.localeCompare(b, 'tr'))
        .map((v) => ({ v, n: sc[v] }));
    }
  }

  // Filters picked in other modes stay visible as removable chips.
  const chips: { k: FilterKey | 'q'; label: string }[] = [];
  if (st.q) chips.push({ k: 'q', label: `“${st.q}”` });
  for (const k of FILTER_KEYS)
    if (st[k] && k !== g && !(k === 'seri' && g === 'marka'))
      chips.push({ k, label: k === 'ton' ? tonName(st.ton) : k === 'ebat' ? `Ebat: ${st[k]}` : st[k] });

  const plain = !isFiltered(st) && !g;
  const ton = st.ton ? TONES.find((t) => t.k === st.ton) : undefined;

  let body: React.ReactNode;
  if (!list.length) {
    body = <p className="py-24 text-center font-mono uppercase text-sm">Bu filtrelerle model yok.</p>;
  } else if (g && !st[g]) {
    const groups: Record<string, Product[]> = {};
    for (const p of list) (groups[groupKey[g](p)] ||= []).push(p);
    body = orderOf(g, Object.keys(groups)).map((v, gi) => (
      <section key={v} className="pb-14">
        <button
          onClick={() => set({ [g]: v, ...(g === 'marka' ? { seri: '' } : {}) })}
          className="flex w-full items-center gap-3 border-b border-black pb-2 mb-6 font-mono uppercase text-left"
        >
          {g === 'renk' && <Dot color={v} />}
          <span className="text-sm font-medium">{v}</span>
          <span className="text-xs text-muted-foreground">{groups[v].length}</span>
          <span className="ml-auto text-xs opacity-60">Sadece bunlar →</span>
        </button>
        <Grid list={groups[v]} firstPriority={gi === 0 ? 12 : 0} morph={morph} onProductClick={onProductClick} />
      </section>
    ));
  } else if (plain && !st.sira && list.length > 8) {
    body = (
      <>
        <Grid list={list.slice(0, 8)} firstPriority={8} morph={morph} onProductClick={onProductClick} />
        <ToneBanners st={st} list={list} onChange={onChange} />
        <Grid list={list.slice(8)} firstPriority={0} morph={morph} onProductClick={onProductClick} />
      </>
    );
  } else {
    body = <Grid list={list} firstPriority={12} morph={morph} onProductClick={onProductClick} />;
  }

  const chip = 'shrink-0 flex items-center gap-2 px-3 py-1.5 font-mono uppercase text-xs whitespace-nowrap';

  return (
    <>
      {st.tur === 'tum' && plain && <CategoryBanners onChange={onChange} />}
      {ton && (
        <div className="pb-6 font-mono uppercase">
          <h1 className="text-lg">{ton.n}</h1>
          <p className="text-xs text-muted-foreground">{ton.d}</p>
        </div>
      )}

      <div id="liste" className="scroll-mt-16 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pb-4">
        <div className="flex items-center gap-4 font-mono uppercase text-sm">
          <span className="text-muted-foreground text-xs">Göz at</span>
          {modesFor(st.tur).map(([m, n]) => (
            <button
              key={m || 'hepsi'}
              onClick={() => set({ g: m as Mode })}
              className={g === m ? 'underline underline-offset-8' : 'opacity-50 hover:opacity-100'}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4 font-mono uppercase text-xs w-full sm:w-auto">
          <input
            type="search"
            value={st.q}
            onChange={(e) => set({ q: e.target.value })}
            placeholder="ARA: MODEL, RENK, KOD"
            className="min-w-0 flex-1 sm:w-56 border-b border-black/30 focus:border-black bg-transparent py-1 outline-none placeholder:text-black/40"
          />
          <select
            value={st.sira}
            onChange={(e) => set({ sira: e.target.value as ListState['sira'] })}
            className="bg-transparent uppercase outline-none cursor-pointer"
            aria-label="Sıralama"
          >
            <option value="">Önerilen</option>
            <option value="yeni">En yeni</option>
            <option value="fiyat">Ucuzdan pahalıya</option>
            <option value="ad">A → Z</option>
          </select>
          <span className="hidden sm:inline text-muted-foreground whitespace-nowrap">{list.length} model</span>
        </div>
      </div>

      {g && (
        <div className="flex gap-2 overflow-x-auto pb-4 -mx-5 px-5">
          <button onClick={() => set({ [g]: '', ...(g === 'marka' ? { seri: '' } : {}) })} className={`${chip} ${st[g] ? 'border border-black/20' : 'bg-black text-white border border-black'}`}>
            Hepsi
          </button>
          {options.map(({ v, n }) => (
            <button
              key={v}
              onClick={() => set({ [g]: st[g] === v ? '' : v, ...(g === 'marka' ? { seri: '' } : {}) })}
              className={`${chip} border ${st[g] === v ? 'bg-black text-white border-black' : 'border-black/20 hover:border-black'}`}
            >
              {g === 'renk' && <Dot color={v} />}
              {v}
              <span className="opacity-50">{n}</span>
            </button>
          ))}
        </div>
      )}
      {series.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-4 -mx-5 px-5">
          {[{ v: '', n: 0 }, ...series].map(({ v, n }) => (
            <button
              key={v || 'tum'}
              onClick={() => set({ seri: v })}
              className={`${chip} ${st.seri === v ? 'underline underline-offset-4' : 'opacity-60 hover:opacity-100'}`}
            >
              {v || 'Tüm seriler'}
              {n > 0 && <span className="opacity-50">{n}</span>}
            </button>
          ))}
        </div>
      )}
      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pb-6">
          {chips.map((c) => (
            <button
              key={c.k}
              onClick={() => set({ [c.k]: '', ...(c.k === 'marka' ? { seri: '' } : {}) })}
              className={`${chip} bg-neutral-100`}
            >
              {c.label} ×
            </button>
          ))}
          <button
            onClick={() => set({ renk: '', marka: '', seri: '', ebat: '', ton: '', q: '' })}
            className={`${chip} underline underline-offset-4`}
          >
            Temizle
          </button>
        </div>
      )}

      <motion.div key={`${st.tur}/${g}/${g ? st[g] : ''}/${st.ton}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
        {body}
      </motion.div>
    </>
  );
}
