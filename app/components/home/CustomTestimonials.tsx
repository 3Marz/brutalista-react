import { memo } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { BrutalTestimonialCard } from '../common/BrutalTestimonialCard';
import { TestimonialsCarousel, type TestimonialItem } from '../common/TestimonialsCarousel';

export interface CustomTestimonialsProps {
  data: {
    items: TestimonialItem[];
    title?: string;
    description?: string;
    position?: number;
    [key: string]: unknown;
  };
}

/**
 * `custom-testimonials` home block — merchant-authored reviews. The shared
 * {@link TestimonialsCarousel} handles the horizontal scroller and controls;
 * {@link BrutalTestimonialCard} supplies the brutal card markup so it can be
 * styled by the theme (the engine-owned `salla-reviews` internals cannot).
 */
export const CustomTestimonials = memo(function CustomTestimonials({
  data,
}: CustomTestimonialsProps) {
  const { t } = useTranslation();
  const { items, title, description } = data;

  if (!items?.length) return null;

  return (
    <TestimonialsCarousel
      items={items}
      blockTitle={title || t('blocks.home.testimonials', 'Customer reviews')}
      description={description}
      renderItem={(item, index) => <BrutalTestimonialCard item={item} index={index} />}
    />
  );
});
