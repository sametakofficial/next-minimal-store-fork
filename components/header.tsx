'use client';

import { MainMenu } from './main-menu';
import { Cart } from './cart';
import { useState } from 'react';
import { useCart } from './cart-context';
import { Logo } from './logo';

interface HeaderProps {
  isBackVisible: boolean;
  onBack: any;
  center?: React.ReactNode;
  onHome?: () => void;
}

export function Header({ isBackVisible, onBack, center, onHome }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { items } = useCart();

  // Runner lengths are metres, so count order lines rather than quantities.
  const totalQuantity = items.length;

  return (
    <nav className="flex items-center justify-between py-0 px-5 fixed top-0 left-0 right-0 z-10 bg-white">
      <div className="flex items-center">
        <MainMenu isBackVisible={isBackVisible} onBack={onBack} />
        <a
          href="/"
          onClick={(e) => {
            if (!onHome) return;
            e.preventDefault();
            onHome();
          }}
          className="flex items-center gap-2 h-12 min-[420px]:pr-2"
          aria-label="Evsev ana sayfa"
        >
          <Logo className="size-6" />
          <span className="hidden md:inline font-mono text-sm font-medium tracking-wider">EVSEV</span>
        </a>
      </div>
      <div className="min-[420px]:absolute min-[420px]:left-1/2 min-[420px]:-translate-x-1/2">{center}</div>
      <div className="flex items-center">
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="relative z-20 size-12 flex items-center justify-center"
          aria-label="Sipariş listesi"
        >
          <svg
            className="size-6"
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="6"
              y="8"
              width="12"
              height="10"
              rx="2"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            ></rect>
            <path
              d="M9 7V7C9 5.34315 10.3431 4 12 4V4C13.6569 4 15 5.34315 15 7V7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            ></path>
          </svg>
          <span className="ml-1 font-semibold">{totalQuantity}</span>
        </button>
        <Cart isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      </div>
    </nav>
  );
}
