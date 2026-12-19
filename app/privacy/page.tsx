import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Gizlilik - EVSEV',
  description: 'Gizlilik bilgileri.',
};

export default function PrivacyPage() {
  return (
    <div className="mt-12 space-y-12 font-mono max-w-[700px] mx-auto">
      <h1 className="text-xl">GİZLİLİK</h1>

      <section className="space-y-4">
        <h2 className="text-lg">VERİLER</h2>
        <p className="leading-relaxed">
          Bu site hesap açmanı ya da kişisel bilgi girmeni istemez. Sipariş listen ve kaldığın yer sadece kendi tarayıcında saklanır.
        </p>
      </section>
    </div>
  );
}
