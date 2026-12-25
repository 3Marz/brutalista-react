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
  const { css } = sass.compile(`${themeRoot}app/styles/${file}`);
  const result = await postcss([
    tailwindcss({ ...tailwindConfig, content: [{ raw: '' }] }),
  ]).process(css, { from: undefined });
  return result.root;
}

function declarationsFor(
  root: Root,
  selector: string | ((selector: string) => boolean),
): Record<string, string> {
  const matches = typeof selector === 'string' ? (s: string) => s === selector : selector;
  const decls: Record<string, string> = {};
  root.walkRules((rule) => {
    if (!rule.selectors.some(matches)) return;
    rule.walkDecls((decl) => {
      decls[decl.prop] = decl.value;
    });
  });
  return decls;
}

describe('account pages and user menu styling', () => {
  it('uses the dot pattern on the engine profile-header gradient class', async () => {
    const root = await compile('02-generic/common.scss');
    const decls = declarationsFor(root, '.profile-header.gradient-bg');
    expect(decls['background-image']).toContain('radial-gradient');
    expect(decls['background-image']).toContain('var(--base-300)');
    expect(decls['background-size']).toContain('0.8rem');
  });

  it('themes the profile-header breadcrumbs for the light dot background', async () => {
    const root = await compile('04-components/user-pages.scss');
    const decls = declarationsFor(root, (selector) =>
      /^\.profile-header \.breadcrumbs \.s-breadcrumb-item$/.test(selector),
    );
    expect(decls.color).toBe('var(--text-color)');
    expect(decls['background-color']).toBe('var(--base-100)');
    expect(decls.fill).toBe('var(--bc)');
  });

  it('styles the user-menu dropdown list with theme colors and a base-200 border', async () => {
    const root = await compile('04-components/user-menu.scss');
    const decls = declarationsFor(root, '.s-user-menu-dropdown-list');
    expect(decls.border).toBe('2px solid var(--base-200)');
    expect(decls['background-color']).toBe('var(--base-50)');
    expect(decls.color).toBe('var(--text-color)');
    expect(decls['border-radius']).toBe('var(--br)');

    const link = declarationsFor(
      root,
      '.s-user-menu-dropdown-list .s-user-menu-dropdown-item-link',
    );
    expect(link.color).toBe('var(--text-color)');

    const hover = declarationsFor(
      root,
      '.s-user-menu-dropdown-list .s-user-menu-dropdown-item-link:hover',
    );
    expect(hover['background-color']).toBe('var(--base-200)');
  });

  it('aligns account cards, rows and the sidebar to theme surfaces and borders', async () => {
    const root = await compile('04-components/user-pages.scss');

    const sidebarDesktop = declarationsFor(
      root,
      'body:has(.profile-header) .sidebar',
    );
    expect(sidebarDesktop.border).toBe('2px solid var(--bc)');
    expect(sidebarDesktop['background-color']).toBe('var(--base-50)');
    expect(sidebarDesktop['border-radius']).toBe('var(--br)');

    const notifications = declarationsFor(
      root,
      'body:has(.profile-header) .main-content .s-notifications-item',
    );
    expect(notifications.border).toBe('2px solid var(--bc)');
    expect(notifications['background-color']).toBe('var(--base-50)');

    const rows = declarationsFor(
      root,
      (selector) =>
        selector.startsWith('body:has(.profile-header) .main-content') &&
        /\.s-(?:orders|wallet)-table-tbody-tr$/.test(selector),
    );
    expect(rows.border).toBe('2px solid var(--bc)');
    expect(rows['background-color']).toBe('var(--base-50)');

    const settingsGap = declarationsFor(
      root,
      (selector) =>
        /\.s-user-settings-section\s*\+\s*\.s-user-settings-section$/.test(selector),
    );
    expect(settingsGap['border-top-width']).toBe('0');
  });
});
