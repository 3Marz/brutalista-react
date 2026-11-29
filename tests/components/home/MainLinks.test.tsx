import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MainLinks } from '../../../app/components/home/MainLinks';

vi.mock('@salla.sa/twilight-components-react/slider', () => ({
  SallaSlider: ({
    blockTitle,
    type,
    id,
    controlsOuter,
    showControls,
    sliderConfig,
    children,
  }: {
    blockTitle?: string;
    type?: string;
    id?: string;
    controlsOuter?: boolean;
    showControls?: boolean;
    sliderConfig?: unknown;
    children?: React.ReactNode;
  }) => (
    <salla-slider
      type={type}
      id={id}
      block-title={blockTitle}
      controls-outer={String(controlsOuter)}
      show-controls={String(showControls)}
      slider-config={JSON.stringify(sliderConfig)}
    >
      {children}
    </salla-slider>
  ),
}));

// Mock the sub-path exports
vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({
    to,
    children,
    className,
    target,
    style,
  }: {
    to: string;
    children?: React.ReactNode;
    className?: string;
    target?: string;
    style?: React.CSSProperties;
  }) => (
    <a href={to} className={className} target={target} style={style}>
      {children}
    </a>
  ),
}));

describe('MainLinks', () => {
  const mockLinks = [
    { url: '/cat1', icon: 'sicon-cat1', title: 'Category 1' },
    { url: '/cat2', icon: 'sicon-cat2', title: 'Category 2' },
  ];

  const mockCategories = [
    { url: '/cat1', name: 'Category 1', icon: 'sicon-cat1' },
    { url: '/cat2', name: 'Category 2', image: 'cat2.jpg' },
  ];

  it('renders SallaSlider with carousel type', () => {
    const { container } = render(<MainLinks data={{ links: mockLinks, position: 1 }} />);
    const slider = container.querySelector('salla-slider');
    expect(slider?.getAttribute('type')).toBe('carousel');
    expect(slider?.getAttribute('id')).toBe('main-links-1');
    expect(slider?.getAttribute('controls-outer')).toBe('true');
    expect(slider?.getAttribute('show-controls')).toBe('false');
  });

  it('centers links that fit without scrolling instead of leaving them at the start edge', () => {
    const { container } = render(<MainLinks data={{ links: mockLinks }} />);
    const config = JSON.parse(
      container.querySelector('salla-slider')?.getAttribute('slider-config') ?? '{}'
    );
    expect(config.centerInsufficientSlides).toBe(true);
  });

  it('passes the title to the slider as its block title', () => {
    const { container } = render(
      <MainLinks data={{ links: mockLinks, title: 'Categories' }} />
    );
    expect(container.querySelector('salla-slider')?.getAttribute('block-title')).toBe(
      'Categories'
    );
  });

  it('renders links with icon', () => {
    const { container } = render(<MainLinks data={{ links: mockLinks }} />);
    const icon = container.querySelector('.slide--cat-entry i');
    expect(icon?.className).toBe('sicon-cat1');
  });

  it("shows a link's image instead of its icon", () => {
    const { container } = render(
      <MainLinks
        data={{
          links: [
            { url: '/perfume', icon: 'sicon-cat1', image: 'perfume.png', title: 'Perfume' },
            { url: '/gifts', icon: 'sicon-gift', title: 'Gifts' },
          ],
        }}
      />
    );
    const [withImage, withIcon] = Array.from(container.querySelectorAll('.slide--cat-entry'));
    expect(withImage.style.backgroundImage).toContain('perfume.png');
    expect(withImage.querySelector('i')).toBeNull();
    expect(withImage.querySelector('.slide--cat-entry__overlay')).toBeTruthy();
    // No image: the icon and the plain card, without an overlay.
    expect(withIcon.style.backgroundImage).toBe('');
    expect(withIcon.querySelector('.slide--cat-entry__overlay')).toBeNull();
    expect(withIcon.querySelector('i')?.className).toBe('sicon-gift');
  });

  it('renders links with the title inside the tile', () => {
    const { container } = render(<MainLinks data={{ links: mockLinks }} />);
    const title = container.querySelector('.slide--cat-entry__label');
    expect(title?.textContent).toBe('Category 1');
  });

  it('renders categories when show_cats is true', () => {
    const { container } = render(
      <MainLinks data={{ categories: mockCategories, show_cats: true }} />
    );
    const items = container.querySelectorAll('.slide--one-eighth');
    expect(items.length).toBe(2);
  });

  it('renders categories as square tiles with an overlay and the label inside', () => {
    const { container } = render(
      <MainLinks data={{ categories: mockCategories, show_cats: true }} />
    );
    const [withIcon, withImage] = Array.from(container.querySelectorAll('.slide--cat-entry'));

    expect(withIcon.querySelector('.slide--cat-entry__content')).toBeTruthy();
    expect(withIcon.querySelector('.slide--cat-entry__overlay')).toBeTruthy();
    expect(withIcon.querySelector('.slide--cat-entry__label')?.textContent).toBe('Category 1');

    expect(withImage.style.backgroundImage).toContain('cat2.jpg');
    expect(withImage.querySelector('.slide--cat-entry__overlay')).toBeTruthy();
    expect(withImage.querySelector('.slide--cat-entry__label')?.textContent).toBe('Category 2');
  });

  it('returns null when no links', () => {
    const { container } = render(<MainLinks data={{ links: [] }} />);
    expect(container.firstChild).toBeNull();
  });
});
