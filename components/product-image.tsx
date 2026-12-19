import Image from 'next/image';
import { useState } from 'react';
import { motion } from 'motion/react';
import { imageUrl, type ImageKind, type Product } from '@/lib/products';

interface ProductImageProps {
  product: Product;
  priority?: boolean;
  maxWidth?: string;
  maxHeight?: string;
  className?: string;
  layoutId?: string;
  kind?: ImageKind;
  // Large view: the small image stays underneath until the large one has loaded,
  // so the shared-layout animation never morphs into an empty box.
  hiRes?: boolean;
}

export function ProductImage({
  product,
  priority = false,
  maxWidth = '100%',
  maxHeight = 'none',
  className = '',
  layoutId,
  kind = 'ana',
  hiRes = false,
}: ProductImageProps) {
  const [loadedSrc, setLoadedSrc] = useState('');
  const large = imageUrl(product, kind, 'l');

  return (
    <motion.div
      className={`relative mb-1 ${className}`}
      style={{
        width: '100%',
        maxWidth,
        maxHeight,
        aspectRatio: '1',
        overflow: 'hidden',
      }}
      layoutId={layoutId}
    >
      <Image
        src={imageUrl(product, kind, 's')}
        alt={product.name}
        fill
        sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 16vw"
        className="object-contain transition-opacity duration-200 aspect-square"
        loading={priority || hiRes ? 'eager' : 'lazy'}
        decoding={priority || hiRes ? 'sync' : 'async'}
      />
      {hiRes && (
        <Image
          key={large}
          src={large}
          alt=""
          fill
          sizes="100vw"
          className={`object-contain transition-opacity duration-300 aspect-square ${
            loadedSrc === large ? 'opacity-100' : 'opacity-0'
          }`}
          loading="eager"
          onLoad={() => setLoadedSrc(large)}
        />
      )}
    </motion.div>
  );
}
