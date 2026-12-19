'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { ChevronRight, Minus, Plus } from 'lucide-react';
import { lineTotal, useCart, type CartItem } from './cart-context';
import { money, PHONE, PHONE_HREF } from '@/lib/catalog';

const fmt = (n: number) => n.toLocaleString('tr-TR', { maximumFractionDigits: 2 });

function describe(item: CartItem) {
  return item.unit === 'm2'
    ? `${item.name} (${item.sku}) — ${item.size} cm × ${fmt(item.quantity)} m = ${fmt((item.size / 100) * item.quantity)} m² — ${money(lineTotal(item))}`
    : `${item.name} (${item.sku}) — ${item.quantity} adet — ${money(lineTotal(item))}`;
}

export function Cart({ isOpen, onClose }: { isOpen: boolean; onClose: any }) {
  const { items, updateQuantity, total } = useCart();
  const [copied, setCopied] = useState(false);

  const copyList = async () => {
    const text = [...items.map(describe), `Toplam: ${money(total)}`].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md border-l-0 p-0 [&_button[aria-label=Close]]:size-12 absolute right-0 top-0 h-full">
        <SheetTitle className="sr-only">Sipariş listesi</SheetTitle>
        <div className="flex flex-col h-full">
          <div className="flex-1 overflow-auto py-6 px-8">
            <p className="font-mono uppercase text-sm pb-6">Sipariş listesi</p>
            {items.length === 0 && (
              <p className="font-mono text-sm text-muted-foreground">
                LİSTE BOŞ. ÜRÜNDE + İLE EKLE.
              </p>
            )}
            {items.map((item) => (
              <div
                key={`${item.id}-${item.size}`}
                className="flex gap-4 py-6 first:pt-0"
              >
                <div className="relative aspect-square h-[120px] bg-[#FFFFFF]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-contain"
                    loading="eager"
                    decoding="sync"
                  />
                </div>
                <div className="flex flex-col justify-between py-1 flex-1">
                  <div className="space-y-1">
                    <p className="font-mono uppercase text-sm">{item.name}</p>
                    <p className="font-mono">{money(lineTotal(item))}</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-sm">
                        {item.unit === 'm2' ? 'EN' : 'EBAT'}
                      </p>
                      <p className="font-mono text-sm">
                        {item.unit === 'm2'
                          ? `${item.size} CM`
                          : (item.dimensions?.replace('x', '×') ?? '—')}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-sm">
                        {item.unit === 'm2' ? 'BOY' : 'ADET'}
                      </p>
                      <div className="flex items-center gap-4">
                        <button
                          className="p-1"
                          onClick={() => updateQuantity(item.id, item.size, -1)}
                          aria-label="Azalt"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono">
                          {fmt(item.quantity)}
                          {item.unit === 'm2' ? ' M' : ''}
                        </span>
                        <button
                          className="p-1"
                          onClick={() => updateQuantity(item.id, item.size, 1)}
                          aria-label="Arttır"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t">
            <div className="p-8 space-y-4">
              <div className="flex justify-between items-center">
                <p className="font-mono uppercase">Toplam</p>
                <p className="font-mono">{money(total)}</p>
              </div>
              <p className="font-mono text-sm text-muted-foreground">
                SİPARİŞ TELEFONLA ALINIR. LİSTEYİ OKU YA DA KOPYALA.
              </p>
              <a
                href={PHONE_HREF}
                className="w-full flex items-center justify-between bg-black text-white p-4 font-mono"
              >
                ARA · {PHONE}
                <ChevronRight className="h-4 w-4" />
              </a>
              {items.length > 0 && (
                <button
                  onClick={copyList}
                  className="w-full flex items-center justify-between border border-black p-4 font-mono"
                >
                  {copied ? 'KOPYALANDI' : 'LİSTEYİ KOPYALA'}
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
