import { lazy, Suspense, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useDocumentClass } from '@salla.sa/twilight-theme-engine/hooks';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useUser } from '@salla.sa/twilight-theme-engine/hooks/useUser';
import { SallaSearch } from '@salla.sa/twilight-components-react/search';
import { QuickViewHost } from '../product/QuickViewHost';
import { Footer } from './Footer';
import { Header } from './Header';
import { ImportantLinksSheet } from './ImportantLinksSheet';
import { MobileAccountSheet } from './MobileAccountSheet';
import { MobileBottomBar } from './MobileBottomBar';
import { MobilePageTitleBar } from './MobilePageTitleBar';
import { SectionTitleReveal } from './SectionTitleReveal';
import { SmoothScroll } from './SmoothScroll';
import { UserMenuSheet } from './UserMenuSheet';
import {
  THEME_TOKENS_STYLE_ID,
  themeTokensCss,
  type BrutalTokenSettings,
} from './ThemeTokens';

/**
 * Theme layout — passed to `<TwilightProvider layout={ThemeLayout}>` in
 * `app/routes/__root.tsx` to swap in the rebuilt {@link Header} and the same
 * global modals (offer / login / scopes) as the engine's `MasterLayout`.
 *
 * `Footer` is a theme fork of the engine component (see `./Footer.tsx` and
 * FORKS.md) that adds the Twig theme's `sub_logo` / `show_store_name_footer` /
 * `lang_button_bottom` settings; `Header` stays theme-owned since it's deeply
 * specific to this theme's nav/search/account UI.
 */
const SallaLoginModal = lazy(() =>
  import('@salla.sa/twilight-components-react/login-modal').then((m) => ({
    default: m.SallaLoginModal,
  }))
);
const SallaScopes = lazy(() =>
  import('@salla.sa/twilight-components-react/scopes').then((m) => ({
    default: m.SallaScopes,
  }))
);
const SallaOfferModal = lazy(() =>
  import('@salla.sa/twilight-components-react/offer-modal').then((m) => ({
    default: m.SallaOfferModal,
  }))
);
const SallaLocalizationModal = lazy(() =>
  import('@salla.sa/twilight-components-react/localization-modal').then((m) => ({
    default: m.SallaLocalizationModal,
  }))
);

export interface ThemeLayoutProps {
  children: ReactNode;
}

const IMG_RATIOS = ['square', 'wide', 'tall'] as const;
type ImgRatio = (typeof IMG_RATIOS)[number];

/** Read the `product_card_img_ratio` dropdown setting (string, or `[{value}]`). */
function productImageRatio(raw: unknown): ImgRatio {
  const first = Array.isArray(raw) ? raw[0] : raw;
  const value =
    typeof first === 'string' ? first : (first as { value?: string } | undefined)?.value;
  return (IMG_RATIOS as readonly string[]).includes(value ?? '')
    ? (value as ImgRatio)
    : 'square';
}

/**
 * The engine's shared modals ThemeLayout mounts globally, each gated on
 * whether the store actually needs it: the offer modal always, the
 * language / currency switcher only when the store has more than one of
 * either, the login modal only for a guest, scopes only when the store has
 * one. Split out from {@link ThemeLayout} itself so that component stays
 * about the page structure (header, footer, bottom bar, sheets) rather than
 * also carrying every modal's own gating condition.
 */
function GlobalModals() {
  const { store, currency } = useTwilight();
  const { locale } = useTranslation();
  const { isLoggedIn } = useUser();
  const showLocalization =
    !!store?.settings?.is_multilingual || !!store?.settings?.currencies_enabled;

  return (
    <>
      <Suspense>
        <SallaOfferModal />
      </Suspense>

      {/* Language / currency switcher — the header nav's sticky footer buttons
          dispatch `localization::open`; mount the modal here since our Header
          replaces the engine one that normally hosts it. */}
      {showLocalization && (
        <Suspense>
          <SallaLocalizationModal
            language={locale}
            currency={currency?.code || 'SAR'}
            suppressHydrationWarning
          />
        </Suspense>
      )}

      {!isLoggedIn && (
        <Suspense>
          <SallaLoginModal
            isEmailAllowed={store?.settings?.auth?.email_allowed}
            isMobileAllowed={store?.settings?.auth?.mobile_allowed}
            suppressHydrationWarning
          />
        </Suspense>
      )}

      {store?.scope && (
        <Suspense>
          <SallaScopes
            selection={store?.scope?.display_as === 'popup' ? 'mandatory' : 'optional'}
            suppressHydrationWarning
          />
        </Suspense>
      )}

      {/* Global search: it must survive the mobile app hiding the header. */}
      <SallaSearch suppressHydrationWarning />
    </>
  );
}

export function ThemeLayout({ children }: ThemeLayoutProps) {
  const { theme } = useTwilight();
  const settings = theme?.settings as Record<string, unknown> | undefined;

  // Body classes the engine does not add itself. `master.twig` put both on
  // `<body>`: the header light/dark state and the global "hide add to cart" flag.
  const extraBodyClasses: string[] = [
    settings?.header_is_dark ? 'header-is-dark' : 'header-is-light',
    settings?.footer_is_dark ? 'footer-is-dark' : 'footer-is-light',
  ];
  if (settings?.hide_add_to_cart_button) extraBodyClasses.push('hide-add-to-cart');
  if (settings?.cool_cart_page) extraBodyClasses.push('cool-cart-page');
  useDocumentClass({ body: { class: extraBodyClasses } });

  // Re-sync the server-rendered token `<style>` when settings change live
  // (theme editor preview / dev settings panel).
  const tokensCss = themeTokensCss(settings as BrutalTokenSettings | undefined);
  useEffect(() => {
    document.getElementById(THEME_TOKENS_STYLE_ID)?.replaceChildren(tokensCss);
  }, [tokensCss]);

  // Owned here so the header's nav drawer and the mobile bottom bar's Categories
  // tab drive the same slide-in panel.
  const [navOpen, setNavOpen] = useState(false);
  // The mobile bottom bar's More tab opens this sheet (settings + contacts +
  // the footer widgets, which the page footer doesn't show on mobile).
  const [accountOpen, setAccountOpen] = useState(false);
  // Its own "Important links" row opens this one in turn -- a second
  // full-screen sheet for the footer menu, not a drill-in within the first.
  const [importantLinksOpen, setImportantLinksOpen] = useState(false);
  // Its own "Account" row (logged in) opens this one in turn -- mirrors the
  // desktop header's user-menu dropdown (notifications / orders / pending
  // orders / wishlist / profile / logout).
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Close every sheet/drawer on any route change — a bottom-bar tab (Home,
  // Cart) or a link inside one of them navigates without touching their own
  // state, so they would otherwise stay open over the new page.
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    setNavOpen(false);
    setAccountOpen(false);
    setImportantLinksOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  const imgRatio = productImageRatio(theme?.settings?.product_card_img_ratio);

  return (
    <>
      <div
        className={`app-inner flex flex-col min-h-full product-card-img--${imgRatio}`}
        suppressHydrationWarning
      >
        <SectionTitleReveal />
        <SmoothScroll />
        <Header navOpen={navOpen} onNavOpenChange={setNavOpen} />
        <MobilePageTitleBar />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
        <MobileBottomBar
          navOpen={navOpen}
          onOpenNav={() => setNavOpen(true)}
          onCloseNav={() => setNavOpen(false)}
          accountOpen={accountOpen}
          onAccountOpenChange={setAccountOpen}
          secondSheetOpen={importantLinksOpen || userMenuOpen}
          onCloseSecondSheet={() => {
            setImportantLinksOpen(false);
            setUserMenuOpen(false);
          }}
        />
      </div>

      <MobileAccountSheet
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        onOpenImportantLinks={() => {
          setAccountOpen(false);
          setImportantLinksOpen(true);
        }}
        onOpenUserMenu={() => {
          setAccountOpen(false);
          setUserMenuOpen(true);
        }}
      />

      <ImportantLinksSheet open={importantLinksOpen} onClose={() => setImportantLinksOpen(false)} />

      <UserMenuSheet open={userMenuOpen} onClose={() => setUserMenuOpen(false)} />

      <GlobalModals />
      <QuickViewHost />
    </>
  );
}
