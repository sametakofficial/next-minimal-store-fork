import './globals.css';
import { GeistMono } from 'geist/font/mono';
import { Metadata, Viewport } from 'next';
import { CartProvider } from '@/components/cart-context';

export const metadata: Metadata = {
  title: 'Evsev · Halı ve Yolluk',
  description: 'Halı ve yolluk modelleri. Sipariş: 0212 923 47 56',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#FFFFFF',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body className={`${GeistMono.className}`}>
        <CartProvider>
          <div
            id="scroller"
            className="flex flex-col min-h-screen h-screen mx-5 overflow-y-scroll"
          >
            {children}
          </div>
        </CartProvider>
      </body>
    </html>
  );
}
