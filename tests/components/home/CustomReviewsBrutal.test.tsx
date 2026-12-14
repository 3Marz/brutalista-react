import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { CustomReviewsBrutal } from '../../../app/components/home/CustomReviewsBrutal';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ locale: 'ar', t: (_k: string, fb?: string) => fb ?? _k }),
}));

const reviews = [
  { profile_img: 'nada.jpg', name: 'ندى الحسيني', text: 'رائحة رائعة', stars: 5 },
  { profile_img: 'khaled.jpg', name: 'خالد الأحمد', text: 'أنصح به', stars: 4 },
];

beforeEach(() => {
  Element.prototype.scrollBy = vi.fn();
});

describe('CustomReviewsBrutal (Twig home.custom-reviews-brutal)', () => {
  it('returns null when there are no saved reviews', () => {
    const { container } = render(<CustomReviewsBrutal data={{ reviews: [] }} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders the saved title and one shared brutal card per review', () => {
    const { container } = render(
      <CustomReviewsBrutal data={{ title: 'آراء العملاء', reviews }} />
    );

    expect(container.querySelector('.s-slider-block__title h2')?.textContent).toBe('آراء العملاء');
    expect(container.querySelectorAll('.s-reviews-testimonial')).toHaveLength(2);
  });

  it('maps the old reviews.profile_img field to the avatar image', () => {
    const { container } = render(<CustomReviewsBrutal data={{ reviews }} />);
    expect(container.querySelector('.s-reviews-testimonial__avatar img')?.getAttribute('src')).toBe(
      'nada.jpg'
    );
  });

  it('maps the old reviews text, name and stars fields', () => {
    const { container, getByText } = render(<CustomReviewsBrutal data={{ reviews }} />);
    expect(getByText('خالد الأحمد')).toBeTruthy();
    expect(getByText('أنصح به')).toBeTruthy();
    const ratings = container.querySelectorAll(
      '.s-reviews-testimonial__rating salla-rating-stars'
    );
    expect(ratings[1].getAttribute('value')).toBe('4');
  });

  it('accepts a localized title object', () => {
    const { container } = render(
      <CustomReviewsBrutal data={{ title: { ar: 'آراء العملاء', en: 'Reviews' }, reviews }} />
    );
    expect(container.querySelector('.s-slider-block__title h2')?.textContent).toBe('آراء العملاء');
  });
});
