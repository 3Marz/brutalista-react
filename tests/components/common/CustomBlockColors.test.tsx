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

  it('applies the section background, its top-margin cover, and text colors', () => {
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
    expect(style).toContain('box-shadow: 0 -1rem 0 0 #112233 !important');
    expect(style).toContain('box-shadow: 0 -2rem 0 0 #112233 !important');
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
