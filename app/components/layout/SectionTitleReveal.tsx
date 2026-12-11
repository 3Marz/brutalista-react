import { useEffect } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';

/**
 * Scroll reveal for section headings.
 *
 * Lenis only smooths the page scroll; it has no scroll-reveal API. This uses an
 * IntersectionObserver, which keeps working with Lenis because Lenis runs on
 * native scroll. Titles are revealed once, then left alone (no per-frame work).
 */
const TITLE_SELECTOR = '.s-block__title h2, .s-slider-block__title h2';
const REVEALED_CLASS = 'is-revealed';

export function SectionTitleReveal() {
  const { theme } = useTwilight();
  const settings = theme?.settings as Record<string, unknown> | undefined;
  const enabled = settings?.enable_title_reveal !== false;

  useEffect(() => {
    if (!enabled || typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      // Covers HMR / stale pre-paint classes after the merchant turns it off.
      document.documentElement.classList.remove('section-title-reveal-js');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add(REVEALED_CLASS);
          observer.unobserve(entry.target);
        }
      },
      // Don't fire at the viewport edge: wait until the heading has scrolled
      // about 20% into the screen (and 20% of the heading is visible).
      { rootMargin: '0px 0px -20% 0px', threshold: 0.2 }
    );

    const seen = new WeakSet<Element>();

    const scan = () => {
      document.querySelectorAll<HTMLElement>(TITLE_SELECTOR).forEach((title) => {
        if (seen.has(title)) return;
        seen.add(title);
        observer.observe(title);
      });
    };

    // Home blocks and sliders mount lazily, so watch for newly added titles too.
    let scanFrame = 0;
    const scheduleScan = () => {
      if (scanFrame) return;
      scanFrame = requestAnimationFrame(() => {
        scanFrame = 0;
        scan();
      });
    };
    const mutations = new MutationObserver(scheduleScan);

    scan();
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
      if (scanFrame) cancelAnimationFrame(scanFrame);
    };
  }, [enabled]);

  return null;
}
