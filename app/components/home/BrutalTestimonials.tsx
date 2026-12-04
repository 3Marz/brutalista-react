import { memo, useEffect, useState } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { BrutalTestimonialCard } from '../common/BrutalTestimonialCard';
import { CustomBlockColors } from '../common/CustomBlockColors';
import { TestimonialsCarousel, type TestimonialItem } from '../common/TestimonialsCarousel';
import { blockSectionId } from '../../lib/blockSection';

const SORT_MAP: Record<string, 'top_rating' | 'random' | 'latest'> = {
  highest: 'top_rating',
  random: 'random',
  newest: 'latest',
};

interface StoreReview {
  avatar?: string;
  name?: string;
  content?: string;
  text?: string;
  stars?: number;
}

interface ReviewsResponse {
  data?: StoreReview[];
}

export interface BrutalTestimonialsData {
  title?: string;
  order_by?: string;
  hide_names?: boolean;
  limit?: number | string;
  display_all_url?: boolean;
  [key: string]: unknown;
}

/**
 * The storefront sends a localized string in `title`; the dev editor keeps
 * multilingual values under `ar` / `en`. Read both so the heading works in
 * preview as well as in production.
 */
function pickTitle(data: BrutalTestimonialsData, locale: string): string | undefined {
  const direct = typeof data.title === 'string' ? data.title.trim() : '';
  if (direct) return direct;

  const candidates = [locale, 'ar', 'en'];
  for (const key of candidates) {
    const value = data[key];
    const title =
      value && typeof value === 'object' ? (value as { title?: unknown }).title : undefined;
    if (typeof title === 'string' && title.trim()) return title.trim();
  }

  return undefined;
}

/**
 * `brutal_testimonials` home block — fetch store reviews the same way the
 * engine-owned `salla-reviews` component does, then render them with the same
 * brutal cards and carousel as `custom-testimonials`.
 */
export const BrutalTestimonials = memo(function BrutalTestimonials({
  data,
}: {
  data: BrutalTestimonialsData;
}) {
  const { t, locale } = useTranslation();
  const title = pickTitle(data, locale);
  const {
    order_by: orderBy,
    hide_names: hideNames,
    limit,
    display_all_url: displayAllUrl,
  } = data;

  const sort = SORT_MAP[orderBy || ''] ?? 'latest';
  const limitNumber = limit !== undefined ? Number.parseInt(String(limit), 10) || 5 : 5;
  const [reviews, setReviews] = useState<StoreReview[]>([]);

  useEffect(() => {
    const salla = window.salla;
    if (!salla) return;

    let cancelled = false;
    setReviews([]);

    salla
      .onReady()
      .then(() =>
        salla.api.request(
          'reviews',
          {
            params: {
              limit: limitNumber,
              source: undefined,
              items: undefined,
              sort,
              type: 'store',
              hide_customer_info: hideNames ? 1 : 0,
            },
          },
          'get'
        )
      )
      .then((response) => {
        if (cancelled) return;
        const data = (response as ReviewsResponse)?.data;
        setReviews(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setReviews([]);
      });

    return () => {
      cancelled = true;
    };
  }, [hideNames, limitNumber, sort]);

  const items: TestimonialItem[] = reviews.map((review) => ({
    avatar: hideNames ? undefined : review.avatar,
    name: hideNames ? undefined : review.name,
    text: review.content ?? review.text,
    stars: Number(review.stars) || 0,
  }));

  return (
    <>
      <CustomBlockColors
        id={blockSectionId('brutal_testimonials', data)}
        data={data}
      />
      <TestimonialsCarousel
        items={items}
        blockTitle={title}
        displayAllUrl={displayAllUrl ? '/testimonials' : undefined}
        displayAllLabel={t('blocks.home.display_all', 'View All')}
        renderItem={(item, index) => <BrutalTestimonialCard item={item} index={index} />}
      />
    </>
  );
});
