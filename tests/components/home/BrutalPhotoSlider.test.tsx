import type { ReactNode } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrutalPhotoSlider } from '../../../app/components/home/BrutalPhotoSlider';

vi.mock('@salla.sa/twilight-components-react/slider', () => ({
  SallaSlider: ({
    id,
    type,
    className,
    centered,
    showControls,
    pagination,
    children,
  }: {
    id?: string;
    type?: string;
    className?: string;
    centered?: boolean;
    showControls?: boolean;
    pagination?: boolean;
    children?: ReactNode;
  }) => (
    <div
      data-testid="brutal-photo-slider"
      data-id={id}
      data-type={type}
      data-class={className}
      data-centered={String(centered)}
      data-show-controls={String(showControls)}
      data-pagination={String(pagination)}
    >
      {children}
    </div>
  ),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, className }: { to: string; children?: unknown; className?: string }) => (
    <a href={to} className={className}>
      {children as never}
    </a>
  ),
  Image: (props: Record<string, unknown>) => (
    <img
      alt={String(props.alt ?? '')}
      src={String(props.src ?? '')}
      width={Number(props.width)}
      height={Number(props.height)}
      className={String(props.className ?? '')}
      draggable={props.draggable as boolean | undefined}
    />
  ),
}));

describe('BrutalPhotoSlider', () => {
  const mockItems = [
    { url: '/photo1', image: 'photo1.jpg' },
    { url: '/photo2', image: 'photo2.jpg' },
  ];

  it('returns null when no items', () => {
    const { container } = render(<BrutalPhotoSlider data={{ items: [] }} />);
    expect(container.firstChild).toBeNull();
  });

  it('uses the native centered slider with one-slide controls and pagination', () => {
    render(<BrutalPhotoSlider data={{ items: mockItems, position: 3 }} />);
    const slider = screen.getByTestId('brutal-photo-slider');

    expect(slider.getAttribute('data-id')).toBe('brutal-photo-slider-3');
    expect(slider.getAttribute('data-type')).toBe('fullwidth');
    expect(slider.getAttribute('data-class')).toContain('brutal-photo-slider');
    expect(slider.getAttribute('data-centered')).toBe('true');
    expect(slider.getAttribute('data-show-controls')).toBe('true');
    expect(slider.getAttribute('data-pagination')).toBe('true');
  });

  it('renders the Twig-sized banner slide per photo, linked to its url', () => {
    const { container } = render(<BrutalPhotoSlider data={{ items: mockItems }} />);
    const slides = container.querySelectorAll('.s-brutal-photo-slider__slide');
    expect(slides.length).toBe(2);
    expect(slides[0].getAttribute('href')).toBe('/photo1');
  });

  it('uses the 1600×500 banner image with contain fit', () => {
    const { container } = render(<BrutalPhotoSlider data={{ items: mockItems }} />);
    const imgs = container.querySelectorAll<HTMLImageElement>(
      '.s-brutal-photo-slider__slide img'
    );
    expect(imgs[0].getAttribute('src')).toBe('photo1.jpg');
    expect(imgs[0].getAttribute('width')).toBe('1600');
    expect(imgs[0].getAttribute('height')).toBe('500');
    expect(imgs[0].className).toContain('object-contain');
  });

  it('switches between contain and cover fit', () => {
    const { container, rerender } = render(
      <BrutalPhotoSlider data={{ items: mockItems, image_fit: 'contain' }} />
    );
    const contained = container.querySelector('.s-brutal-photo-slider__slide img');
    expect(contained?.className).toContain('object-contain');

    rerender(<BrutalPhotoSlider data={{ items: mockItems, image_fit: 'cover' }} />);
    const covered = container.querySelector('.s-brutal-photo-slider__slide img');
    expect(covered?.className).toContain('object-cover');
    expect(covered?.className).not.toContain('object-contain');
  });

  it('keeps the photo from starting a native image drag', () => {
    const { container } = render(<BrutalPhotoSlider data={{ items: mockItems }} />);
    const img = container.querySelector('.s-brutal-photo-slider__slide img');
    expect(img?.getAttribute('draggable')).toBe('false');
  });
});
