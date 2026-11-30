import { memo } from 'react';
import { Link, Image } from '@salla.sa/twilight-theme-engine/common';
import { SallaSlider } from '@salla.sa/twilight-components-react/slider';

interface PhotoItem {
  id?: string | number;
  url?: string;
  link_type?: string;
  image?: string;
}

export interface BrutalPhotoSliderProps {
  data: {
    items?: PhotoItem[];
    position?: number;
    is_repeated?: boolean;
    /** How each banner fills its 1600×500 frame. */
    image_fit?: 'cover' | 'contain';
    [key: string]: unknown;
  };
}

/**
 * `brutal-photo-slider` home block, ported from the Twig theme's
 * `home/photos-slider.twig`.
 *
 * Uses the native slider so each banner is centered and one arrow click moves
 * exactly one image. Banners are 100% wide on small screens and 80% from `lg`;
 * the arrows are hidden on phones in favour of pagination dots. The merchant
 * can choose `object-cover` or `object-contain` per block.
 *
 * `PhotosSlider` remains the default `photos-slider` block; this variant is
 * added to `twilight.json` as a separate merchant block.
 */
export const BrutalPhotoSlider = memo(function BrutalPhotoSlider({
  data,
}: BrutalPhotoSliderProps) {
  const items = data.items || [];
  const position = data.position ?? 0;
  const imageFit = data.image_fit === 'cover' ? 'cover' : 'contain';

  if (!items.length) return null;

  return (
    <SallaSlider
      id={`brutal-photo-slider-${position}`}
      type="fullwidth"
      className="brutal-photo-slider"
      centered
      showControls
      pagination
    >
      <div slot="items">
        {items.map((item, index) => (
          <Link
            key={item.id ?? `${item.url ?? ''}:${item.image ?? ''}`}
            to={item.url || '#'}
            className="s-brutal-photo-slider__slide mx-4"
          >
            <Image
              src={item.image}
              className={`w-full h-full rounded-neo ${
                imageFit === 'cover' ? '!object-cover' : '!object-contain'
              }`}
              alt={`image-slider-${index}`}
              width={1600}
              height={500}
              priority={index === 0}
              draggable={false}
            />
          </Link>
        ))}
      </div>
    </SallaSlider>
  );
});
