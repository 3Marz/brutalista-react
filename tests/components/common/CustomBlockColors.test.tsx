import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { CustomBlockColors } from '../../../app/components/common/CustomBlockColors';

const css = (container: HTMLElement) => container.querySelector('style')?.textContent ?? '';

describe('CustomBlockColors', () => {
  it('renders nothing while custom colors are off', () => {
    const { container } = render(
      <CustomBlockColors id="home-block-test-1" data={{ use_custom_colors: false }} />
    );
    expect(container.querySelector('style')).toBeNull();
  });

  it('applies the section background with padding (no box-shadow extension) and text colors', () => {
    const { container } = render(
      <CustomBlockColors
        id="home-block-test-1"
        data={{
          use_custom_colors: true,
          custom_background_color: '#112233',
          custom_text_color: '#fefefe',
        }}
      />
    );

    const style = css(container);
    expect(style).toContain('#home-block-test-1');
    expect(style).toContain('background-color: #112233 !important');
    expect(style).toContain('padding-top: 1rem');
    expect(style).toContain('padding-bottom: 1rem');
    expect(style).toContain('padding-top: 2rem');
    expect(style).toContain('padding-bottom: 2rem');
    expect(style).not.toContain('box-shadow');
    expect(style).toContain('color: #fefefe !important');
    expect(style).toContain('.s-slider-nav-arrow');
  });

  it('scopes every selector in the comma-separated heading selector', () => {
    const { container } = render(
      <CustomBlockColors
        id="home-block-test-1"
        data={{ use_custom_colors: true, custom_text_color: '#fefefe' }}
      />
    );

    const style = css(container);
    expect(style).toContain('#home-block-test-1 .s-block__title h2');
    expect(style).toContain('#home-block-test-1 .s-slider-block__title h2');
    expect(style).not.toContain(', .s-slider-block__title h2 {');
  });

  it('accepts a block-specific heading selector', () => {
    const { container } = render(
      <CustomBlockColors
        id="home-block-test-1"
        data={{ use_custom_colors: true, custom_text_color: '#123456' }}
        headingSelector="h2"
      />
    );
    expect(css(container)).toContain('#home-block-test-1 h2');
  });

  it('applies top and bottom borders on the section when custom colors and borders are on', () => {
    const { container } = render(
      <CustomBlockColors
        id="home-block-test-1"
        data={{
          use_custom_colors: true,
          custom_background_color: '#ffffff',
          use_custom_borders: true,
          custom_border_color: '#aabbcc',
          custom_border_width: 3,
          custom_border_style: 'dashed',
        }}
      />
    );

    const style = css(container);
    expect(style).toContain('#home-block-test-1');
    expect(style).toContain('border-top: 3px dashed #aabbcc !important');
    expect(style).toContain('border-bottom: 3px dashed #aabbcc !important');
    expect(style).toContain('padding-top: 1rem');
  });

  it('renders no borders while custom colors are off, even with the border toggle on', () => {
    const { container } = render(
      <CustomBlockColors
        id="home-block-test-1"
        data={{
          use_custom_colors: false,
          use_custom_borders: true,
          custom_border_color: '#aabbcc',
        }}
      />
    );
    expect(container.querySelector('style')).toBeNull();
  });

  it('defaults borders to 2px solid when width/style are missing or invalid', () => {
    const { container } = render(
      <CustomBlockColors
        id="home-block-test-1"
        data={{
          use_custom_colors: true,
          custom_background_color: '#ffffff',
          use_custom_borders: true,
          custom_border_color: '#000000',
          custom_border_width: 'wide',
          custom_border_style: 'wavy',
        }}
      />
    );

    const style = css(container);
    expect(style).toContain('border-top: 2px solid #000000 !important');
    expect(style).toContain('border-bottom: 2px solid #000000 !important');
  });

  it('accepts dropdown-shaped border style values', () => {
    const { container } = render(
      <CustomBlockColors
        id="home-block-test-1"
        data={{
          use_custom_colors: true,
          custom_background_color: '#ffffff',
          use_custom_borders: true,
          custom_border_color: '#112233',
          custom_border_style: [{ value: 'dotted' }],
        }}
      />
    );

    expect(css(container)).toContain('border-top: 2px dotted #112233 !important');
  });

  it('renders no borders while the border toggle is off', () => {
    const { container } = render(
      <CustomBlockColors
        id="home-block-test-1"
        data={{
          use_custom_colors: true,
          use_custom_borders: false,
          custom_border_color: '#112233',
        }}
      />
    );
    expect(container.querySelector('style')).toBeNull();
  });

  it('ignores invalid color values', () => {
    const { container } = render(
      <CustomBlockColors
        id="home-block-test-1"
        data={{
          use_custom_colors: true,
          custom_background_color: 'red; background:url(x)',
          custom_text_color: 'not-a-color',
        }}
      />
    );
    expect(container.querySelector('style')).toBeNull();
  });
});
