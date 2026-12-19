import { products } from '@/lib/products';
import { Store } from '@/components/store';

export async function generateStaticParams() {
  return products.map((product) => ({
    slug: product.id,
  }));
}

// A product URL opens the same page with the product on top of the list,
// so a reload or a shared link keeps the list underneath.
export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const slug = (await params).slug;
  return <Store initialSlug={slug} />;
}
