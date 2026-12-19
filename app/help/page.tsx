import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Yardım - EVSEV',
  description: 'Sipariş ve yardım bilgileri.',
};

export default function HelpPage() {
  return (
    <div className="mt-12 space-y-12 font-mono max-w-[700px] mx-auto">
      <h1 className="text-xl">YARDIM</h1>

      <section className="space-y-4">
        <h2 className="text-lg">SİPARİŞ</h2>
        <p className="leading-relaxed">
          Siparişler telefonla alınır: 0212 923 47 56. Beğendiğin modelleri + ile sipariş listesine ekle, aradığında listeyi oku ya da kopyalayıp gönder.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg">YOLLUK ÖLÇÜSÜ</h2>
        <p className="leading-relaxed">
          Rulo ve shaggy yolluklar metreyle kesilir. Listeye eklerken eni seç, boyu sipariş listesinde yarım metre adımlarla ayarla. Fiyat m² üzerinden hesaplanır.
        </p>
      </section>
    </div>
  );
}
