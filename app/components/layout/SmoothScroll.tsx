import { useEffect, useRef } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import type Lenis from 'lenis';
import { smoothScrollLevel, smoothScrollOptions } from '../../lib/smoothScroll';
import 'lenis/dist/lenis.css';

/**
 * Optional Lenis smooth page scrolling (`smooth_scroll` theme setting).
 *
 * Lenis is imported only in the browser effect, so SSR never touches `window`.
 * `none` mounts nothing and keeps native scrolling. `mid` / `high` smooth wheel
 * scrolling with progressively more smoothing; touch stays native, so phones
 * keep their usual feel. Nested scrollables (sheets, sliders, selects) scroll
 * natively instead of being captured by the page instance.
 */
export function SmoothScroll() {
  const { theme } = useTwilight();
  const settings = theme?.settings as Record<string, unknown> | undefined;
  const level = smoothScrollLevel(settings?.smooth_scroll);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (level === 'none') return;

    let cancelled = false;
    let instance: Lenis | null = null;

    import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return;
      instance = new Lenis({
        autoRaf: true,
        autoResize: true,
        // Keep hash links working; Lenis otherwise swallows them while scrolling.
        anchors: true,
        // Sheets, modals and sliders keep their own native scrolling.
        allowNestedScroll: true,
        // Router navigation should not keep gliding to the old page's target.
        stopInertiaOnNavigate: true,
        lerp: smoothScrollOptions[level].lerp,
      });
      lenisRef.current = instance;
    });

    return () => {
      cancelled = true;
      instance?.destroy();
      lenisRef.current = null;
    };
  }, [level]);

  // A client-side navigation changes the scroll target behind Lenis' back;
  // sync it to wherever the router landed instead of animating from stale state.
  useEffect(() => {
    lenisRef.current?.reset();
  }, [pathname]);

  return null;
}
