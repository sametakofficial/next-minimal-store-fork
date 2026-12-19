'use client';

import { useState, useEffect, useCallback, useLayoutEffect, useRef, useTransition } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { getProductById, type Product } from '@/lib/products';
import { Header } from '@/components/header';
import { Catalog, TurTabs } from '@/components/catalog';
import { ProductView } from '@/components/product-view';
import { EMPTY, searchFor, stateFromSearch, type ListState } from '@/lib/catalog';

// The list and the product view are one page: opening a product only swaps the URL
// to /p/<id>. List filters live in the query string; both they and the scroll
// position are kept in sessionStorage so a reload (even on /p/<id>) returns you
// to the same spot.
const LIST_KEY = 'evsev-liste';
const SCROLL_KEY = 'evsev-kaydirma';

const scroller = () => document.getElementById('scroller');

function readSession(key: string) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeSession(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {}
}

export function Store({ initialSlug }: { initialSlug?: string }) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(
    () => (initialSlug && getProductById(initialSlug)) || null,
  );
  const [st, setSt] = useState<ListState>(EMPTY);
  const [ready, setReady] = useState(false);
  // A product opened by URL (reload, shared link) appears in place: no shared-layout
  // morph and no enter animation. The morph is enabled on the first click in the list.
  const [morph, setMorph] = useState(!initialSlug);
  const [_, startTransition] = useTransition();
  const stRef = useRef(st);
  stRef.current = st;

  // Restore the list state on first load.
  useEffect(() => {
    const onList = !window.location.pathname.startsWith('/p/');
    const search = onList ? window.location.search : readSession(LIST_KEY) || '';
    setSt(stateFromSearch(search));
    setReady(true);
  }, []);

  // ...then the scroll position, once the restored list has rendered.
  useLayoutEffect(() => {
    if (!ready) return;
    const saved = readSession(SCROLL_KEY);
    const el = scroller();
    if (!saved || !el) return;
    const { search, top } = JSON.parse(saved);
    if (search === searchFor(stRef.current)) el.scrollTop = top;
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    writeSession(LIST_KEY, searchFor(st));
  }, [st, ready]);

  useEffect(() => {
    const el = scroller();
    if (!el) return;
    let t: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      clearTimeout(t);
      t = setTimeout(
        () => writeSession(SCROLL_KEY, JSON.stringify({ search: searchFor(stRef.current), top: el.scrollTop })),
        120,
      );
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const handleListChange = useCallback((next: ListState) => {
    setSt(next);
    window.history.replaceState(null, '', `/${searchFor(next)}`);
    // Keep the controls in view when a filter changes further down the page.
    const el = scroller();
    const anchor = document.getElementById('liste');
    if (el && anchor && el.scrollTop > anchor.offsetTop) el.scrollTop = anchor.offsetTop - 56;
  }, []);

  const handleProductClick = (product: Product) => {
    setMorph(true);
    startTransition(() => {
      setSelectedProduct(product);
      window.history.pushState({ fromList: true }, '', `/p/${product.id}`);
    });
  };

  const handleBack = useCallback(() => {
    startTransition(() => {
      setSelectedProduct(null);
      if (window.history.state?.fromList) window.history.back();
      else window.history.pushState(null, '', `/${searchFor(stRef.current)}`);
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (selectedProduct) {
        if (event.key === 'Escape') {
          handleBack();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedProduct, handleBack]);

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path.startsWith('/p/')) {
        setSelectedProduct(getProductById(decodeURIComponent(path.slice(3))) ?? null);
      } else {
        setSelectedProduct(null);
        setSt(stateFromSearch(window.location.search));
      }
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    document.title = selectedProduct ? `${selectedProduct.name} · Evsev` : 'Evsev · Halı ve Yolluk';
  }, [selectedProduct]);

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        isBackVisible={!!selectedProduct}
        onBack={handleBack}
        onHome={() => {
          if (selectedProduct) handleBack();
          handleListChange(EMPTY);
          scroller()?.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        center={
          <TurTabs
            st={selectedProduct ? null : st}
            onChange={(tur) => {
              if (selectedProduct) handleBack();
              handleListChange({ ...st, tur, marka: '', seri: '', ebat: '', g: st.g === 'ebat' && tur === 'yolluk' ? '' : st.g });
            }}
          />
        }
      />
      <main className="flex-grow relative pt-16">
        <motion.div
          className="pb-16"
          // Hidden from the first paint when the page opens on a product, and fully
          // hidden (not just transparent) while a product is open.
          initial={false}
          animate={
            selectedProduct
              ? { opacity: 0, transitionEnd: { visibility: 'hidden' } }
              : { opacity: 1, visibility: 'visible' }
          }
          transition={{ duration: 0.3 }}
          style={{ pointerEvents: selectedProduct ? 'none' : undefined }}
        >
          <Catalog st={st} morph={morph} onChange={handleListChange} onProductClick={handleProductClick} />
        </motion.div>

        <AnimatePresence initial={false}>
          {selectedProduct && (
            <motion.div
              key="product"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 flex flex-col items-center bg-white overflow-y-auto"
              style={{
                top: '0',
                paddingTop: 'calc(48px + env(safe-area-inset-top))',
                paddingBottom: 'env(safe-area-inset-bottom)',
              }}
            >
              <ProductView product={selectedProduct} morph={morph} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
