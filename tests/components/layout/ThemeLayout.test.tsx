import { describe, it, expect, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { ThemeLayout } from '../../../app/components/layout/ThemeLayout';

vi.mock('@tanstack/react-router', () => ({
  useRouterState: ({ select }: { select: (s: unknown) => unknown }) =>
    select({ location: { pathname: '/ar' } }),
}));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({
    theme: { settings: {} },
    store: { settings: {} },
    currency: { code: 'SAR' },
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  useDocumentClass: () => {},
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ locale: 'ar', t: (_k: string, fb?: string) => fb ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useUser', () => ({
  useUser: () => ({ isLoggedIn: true }),
}));

vi.mock('@salla.sa/twilight-components-react/search', () => ({
  SallaSearch: () => <salla-search />,
}));

vi.mock('@salla.sa/twilight-components-react/offer-modal', () => ({
  SallaOfferModal: () => null,
}));
vi.mock('@salla.sa/twilight-components-react/login-modal', () => ({
  SallaLoginModal: () => null,
}));
vi.mock('@salla.sa/twilight-components-react/scopes', () => ({
  SallaScopes: () => null,
}));
vi.mock('@salla.sa/twilight-components-react/localization-modal', () => ({
  SallaLocalizationModal: () => null,
}));

vi.mock('../../../app/components/layout/Header', () => ({
  Header: () => <header data-testid="header" />,
}));
vi.mock('../../../app/components/layout/Footer', () => ({
  Footer: () => <footer data-testid="footer" />,
}));
vi.mock('../../../app/components/layout/MobileBottomBar', () => ({
  MobileBottomBar: () => null,
}));
vi.mock('../../../app/components/layout/MobilePageTitleBar', () => ({
  MobilePageTitleBar: () => null,
}));
vi.mock('../../../app/components/layout/ImportantLinksSheet', () => ({
  ImportantLinksSheet: () => null,
}));
vi.mock('../../../app/components/layout/MobileAccountSheet', () => ({
  MobileAccountSheet: () => null,
}));
vi.mock('../../../app/components/layout/UserMenuSheet', () => ({
  UserMenuSheet: () => null,
}));
vi.mock('../../../app/components/product/QuickViewHost', () => ({
  QuickViewHost: () => null,
}));

describe('ThemeLayout global search', () => {
  it('mounts SallaSearch in the root layout, outside the header', async () => {
    const { container } = render(
      <ThemeLayout>
        <main />
      </ThemeLayout>
    );

    await waitFor(() => expect(container.querySelector('salla-search')).toBeTruthy());
    expect(container.querySelector('header salla-search')).toBeNull();
  });
});
