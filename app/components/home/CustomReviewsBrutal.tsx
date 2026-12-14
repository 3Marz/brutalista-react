import { memo } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { BrutalTestimonialCard } from '../common/BrutalTestimonialCard';
import { TestimonialsCarousel, type TestimonialItem } from '../common/TestimonialsCarousel';

interface CustomReview {
  profile_img?: string;
  name?: string;
  text?: string;
  stars?: number | string;
}

export interface CustomReviewsBrutalData {
  title?: unknown;
  reviews?: CustomReview[];
  [key: string]: unknown;
}

/** The title field is multilanguage; accept both the production string and preview objects. */
function pickTitle(data: CustomReviewsBrutalData, locale: string): string | undefined {
  const direct = typeof data.title === 'string' ? data.title.trim() : '';
  if (direct) return direct;

  if (data.title && typeof data.title === 'object') {
    const localized = (data.title as Record<string, unknown>)[locale];
    if (typeof localized === 'string' && localized.trim()) return localized.trim();
    for (const key of ['ar', 'en']) {
      const value = (data.title as Record<string, unknown>)[key];
      if (typeof value === 'string' && value.trim()) return value.trim();
    }
  }

  for (const key of [locale, 'ar', 'en']) {
    const value = data[key];
    const title = value && typeof value === 'object' ? (value as { title?: unknown }).title : undefined;
    if (typeof title === 'string' && title.trim()) return title.trim();
  }

  return undefined;
}

/**
 * `home.custom-reviews-brutal` — merchant-authored static reviews.
 *
 * The Twig theme rendered these in its own slider; the React theme reuses the
 * shared testimonial carousel/card so the block matches `custom-testimonials`
 * and `brutal_testimonials`. The old collection keys are preserved so existing
 * merchant review entries keep working.
 */
export const CustomReviewsBrutal = memo(function CustomReviewsBrutal({
  data,
}: {
  data: CustomReviewsBrutalData;
}) {
  const { locale } = useTranslation();
  const title = pickTitle(data, locale);
  const reviews = Array.isArray(data.reviews) ? data.reviews : [];

  const items: TestimonialItem[] = reviews.map((review) => ({
    avatar: review.profile_img,
    name: review.name,
    text: review.text,
    stars: Number(review.stars) || 0,
  }));

  if (!items.length) return null;

  return (
    <TestimonialsCarousel
      items={items}
      blockTitle={title}
      renderItem={(item, index) => <BrutalTestimonialCard item={item} index={index} />}
    />
  );
});
