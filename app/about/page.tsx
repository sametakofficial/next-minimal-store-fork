import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Hakkında - EVSEV',
  description: 'Evsev halı ve yolluk modelleri.',
};

export default function AboutPage() {
  return (
    <div className="mt-12 space-y-12 font-mono max-w-[700px] mx-auto">
      <h1 className="text-xl">HAKKINDA</h1>

      <section className="space-y-4">
        <h2 className="text-lg">EVSEV</h2>
        <p className="leading-relaxed">
          Halı ve yolluk modellerimizi tek sayfada gezebilmen için hazırlandı. Rengine, markasına ve ebadına göre süz; beğendiğini telefonla sipariş ver.
        </p>
      </section>
    </div>
  );
}
