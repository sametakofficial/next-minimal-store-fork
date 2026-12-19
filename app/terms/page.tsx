import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Koşullar - EVSEV',
  description: 'Fiyat ve sipariş koşulları.',
};

export default function TermsPage() {
  return (
    <div className="mt-12 space-y-12 font-mono max-w-[700px] mx-auto">
      <h1 className="text-xl">KOŞULLAR</h1>

      <section className="space-y-4">
        <h2 className="text-lg">FİYATLAR</h2>
        <p className="leading-relaxed">
          Sitedeki fiyatlar bilgi amaçlıdır. Kesin fiyat, stok ve teslimat sipariş sırasında telefonda teyit edilir.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg">GÖRSELLER</h2>
        <p className="leading-relaxed">
          Oda görselleri temsilidir. Renk tonu ekrana göre farklı görünebilir.
        </p>
      </section>
    </div>
  );
}
