import type { ReactNode } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { CustomReviewsBrutal } from '../../../app/components/home/CustomReviewsBrutal';

vi.mock('@salla.sa/twilight-components-react/slider', () => ({
  SallaSlider: ({
    blockTitle,
    children,
  }: {
    blockTitle?: string;
    children?: ReactNode;
  }) => (
    <div data-testid="reviews-slider" data-block-title={blockTitle ?? ''}>
      {children}
    </div>
  ),
}));

vi.mock('@salla.sa/twilight-components-react/rating-stars', () => ({
  SallaRatingStars: ({ value }: { value: number }) => (
    <span data-testid="review-rating" data-value={value} />
  ),
}));

const reviews = [
  { profile_img: 'a.jpg', name: 'ندى', text: 'رائع', stars: 5 },
  { profile_img: 'b.jpg', name: 'خالد', text: 'ممتاز', stars: 4 },
];

describe('CustomReviewsBrutal', () => {
  it('renders the title with the shared block title class', () => {
    const { container } = render(
      <CustomReviewsBrutal data={{ title: 'آراء العملاء', reviews }} />
    );

    expect(container.querySelector('.s-block__title h2')?.textContent).toBe('آراء العملاء');
    expect(container.querySelector('[data-testid="reviews-slider"]')?.getAttribute('data-block-title')).toBe(
      ''
    );
  });

  it('does not render an empty title wrapper when the block has no title', () => {
    const { container } = render(<CustomReviewsBrutal data={{ reviews }} />);

    expect(container.querySelector('.s-block__title')).toBeNull();
  });
});
