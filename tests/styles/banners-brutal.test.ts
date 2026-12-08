// @vitest-environment node
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import * as sass from 'sass';
import postcss, { type Root } from 'postcss';
import tailwindcss from 'tailwindcss';

const themeRoot = fileURLToPath(new URL('../../', import.meta.url));
const tailwindConfig = createRequire(import.meta.url)(`${themeRoot}tailwind.config.cjs`);

async function compile(file: string): Promise<Root> {
  const { css } = sass.compile(`${themeRoot}app/styles/04-components/${file}`);
  const result = await postcss([
    tailwindcss({ ...tailwindConfig, content: [{ raw: '' }] }),
  ]).process(css, { from: undefined });
  return result.root;
}

function declarations(root: Root, selector: string): Record<string, string> {
  const decls: Record<string, string> = {};
  root.walkRules((rule) => {
    if (rule.selectors.includes(selector)) {
      rule.walkDecls((decl) => {
        decls[decl.prop] = decl.value;
      });
    }
  });
  return decls;
}

describe('banners_brutal pagination', () => {
  it('reuses the BrutalPhotoSlider pill on every screen size', async () => {
    const root = await compile('brutal-blocks.scss');

    const swiper = declarations(root, 'salla-slider.banner-slider .swiper');
    expect(swiper.display).toBe('block');

    const pill = declarations(
      root,
      'salla-slider.banner-slider .swiper-pagination.swiper-pagination-bullets'
    );
    expect(pill.position).toBe('static');
    expect(pill['margin-top']).toBe('0.75rem');
    expect(pill.border).toBe('2px solid var(--bc)');
    expect(pill.background).toBe('var(--base-50)');

    const bullet = declarations(root, 'salla-slider.banner-slider .swiper-pagination-bullet');
    expect(bullet.width).toBe('0.375rem');
    expect(bullet.height).toBe('0.375rem');
    expect(bullet.opacity).toBe('1');

    const active = declarations(
      root,
      'salla-slider.banner-slider .swiper-pagination-bullet-active'
    );
    expect(active.width).toBe('1.25rem');
    expect(active['background-color']).toBe('var(--bc)');
  });
});
