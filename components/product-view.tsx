'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { AddToCart } from '@/components/add-to-cart';
import { ProductImage } from '@/components/product-image';
import { type ImageKind, type Product } from '@/lib/products';
import { PHONE, PHONE_HREF, discount, money, subline, typeName } from '@/lib/catalog';

const KIND_LABEL: Record<ImageKind, string> = { ana: 'ÜRÜN', oda: 'ODADA', doku: 'DESEN' };

export function ProductView({ product, morph }: { product: Product; morph: boolean }) {
  const [kind, setKind] = useState<ImageKind>('ana');
  const off = discount(product);

  useEffect(() => setKind('ana'), [product.id]);

  const specs = [
    ['TÜR', typeName(product)],
    ['DESEN KODU', product.code],
    ['RENK', product.color && !/^\d+$/.test(product.color) ? product.color : product.colors.join(', ')],
    [
      'EBAT',
      product.dimensions
        ? product.dimensions.replace('x', ' × ') + ' CM'
        : product.unit === 'm2'
          ? 'RULODAN İSTENEN BOYDA KESİLİR'
          : null,
    ],
    ['MALZEME', product.material],
  ].filter((r): r is [string, string] => !!r[1]);

  return (
    <>
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center p-4">
        <ProductImage
          product={product}
          kind={kind}
          hiRes
          maxWidth="100%"
          maxHeight="calc(100vh - 300px - env(safe-area-inset-top) - env(safe-area-inset-bottom))"
          className="w-full"
          layoutId={morph ? `product-image-${product.id}` : undefined}
        />
        <motion.div
          className="flex gap-4 pt-3 font-mono text-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {product.images.map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={kind === k ? 'underline underline-offset-4' : 'opacity-50 hover:opacity-100'}
            >
              {KIND_LABEL[k]}
            </button>
          ))}
        </motion.div>
      </div>

      <motion.div
        className="w-full max-w-md mx-auto p-4 pb-16"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      >
        <p className="text-center font-mono text-xs uppercase text-muted-foreground">
          {subline(product)}
        </p>
        <h1 className="text-center font-mono uppercase font-medium pt-1">{product.name}</h1>
        <AddToCart product={product} />
        <p className="text-center font-mono pt-2">
          {money(product.price)}
          {product.unit === 'm2' && ' / M²'}
          {off > 0 && (
            <>
              <span className="ml-3 text-muted-foreground line-through">{money(product.compare!)}</span>
              <span className="ml-2">-%{off}</span>
            </>
          )}
        </p>
        <dl className="mt-8 border-t border-black/10 font-mono text-xs">
          {specs.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2 border-b border-black/10">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="text-right uppercase">{v}</dd>
            </div>
          ))}
        </dl>
        {product.note && <p className="mt-4 font-mono text-xs text-muted-foreground">{product.note}</p>}
        <a
          href={PHONE_HREF}
          className="mt-8 w-full flex items-center justify-between bg-black text-white p-4 font-mono"
        >
          SİPARİŞ VER
          <span>{PHONE}</span>
        </a>
        <p className="mt-3 text-center font-mono text-[11px] text-muted-foreground">
          ODA GÖRSELLERİ TEMSİLİDİR.
        </p>
      </motion.div>
    </>
  );
}
