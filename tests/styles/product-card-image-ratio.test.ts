// @vitest-environment node
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import * as sass from 'sass';
import postcss, { type Root } from 'postcss';
import tailwindcss from 'tailwindcss';

const themeRoot = fileURLToPath(new URL('../../', import.meta.url));
const tailwindConfig = createRequire(import.meta.url)(`${themeRoot}tailwind.config.cjs`);
const mixins = readFileSync(`${themeRoot}app/styles/02-generic/_mixins.scss`, 'utf8');

async function compile(relativePath: string): Promise<Root> {
  const source = readFileSync(`${themeRoot}app/styles/${relativePath}`, 'utf8');
  const { css } = sass.compileString(`${mixins}\n${source}`);
  const result = await postcss([
    tailwindcss({ ...tailwindConfig, content: [{ raw: '' }] }),
  ]).process(css, { from: undefined });
  return result.root;
}

function declarations(root: Root, selector: string): Record<string, string> {
  const decls: Record<string, string> = {};
  root.walkRules((rule) => {
    if (!rule.selectors.includes(selector)) return;
    rule.walkDecls((decl) => {
      decls[decl.prop] = decl.value;
    });
  });
  return decls;
}

describe('shared product-card image ratio', () => {
  it('exposes the selected ratio as a CSS variable for other card layouts', async () => {
    const root = await compile('04-components/product.scss');

    expect(declarations(root, '.product-card-img--square')['--product-card-image-ratio']).toBe(
      '1 / 1'
    );
    expect(declarations(root, '.product-card-img--wide')['--product-card-image-ratio']).toBe(
      '4 / 3'
    );
    expect(declarations(root, '.product-card-img--tall')['--product-card-image-ratio']).toBe(
      '3 / 4'
    );
    expect(declarations(root, '.product-card-img--auto')['--product-card-image-ratio']).toBe(
      '1 / 1'
    );
  });

  it('applies it to the horizontal list card image', async () => {
    const root = await compile('04-components/product-list.scss');
    const horizontal = declarations(
      root,
      '.s-products-list-horizontal-cards .s-product-card-horizontal > div:first-child'
    );

    expect(horizontal['aspect-ratio']).toBe('var(--product-card-image-ratio, auto)');
    expect(horizontal.height).toBe('auto');
    expect(horizontal['align-self']).toBe('flex-start');
  });

  it('applies it to the discounted product card image', async () => {
    const root = await compile('03-elements/neo-button.scss');
    const discount = declarations(root, '.discount-product-card__image');

    expect(discount['aspect-ratio']).toBe('var(--product-card-image-ratio, 1/1)');
    expect(discount.height).toBe('auto');
  });
});
