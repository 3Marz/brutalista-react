import { useEffect } from 'react';
import { createImageZoom } from '../lib/imageZoom';

/**
 * Mounts the product-gallery magnifier while `imageZoom` is on.
 *
 * The web component owns the slide lifecycle, so the controller is refreshed
 * on `afterInit`, `slideChange` and resize. It never runs on phones or when
 * the setting is off, and cleans every listener/glass on unmount.
 */
export function useImageZoom({
  sliderId,
  enabled,
  ready,
}: {
  sliderId: string;
  enabled: boolean;
  /** Re-run after the slider web component reports `afterInit`. */
  ready?: boolean;
}) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const slider = document.getElementById(sliderId);
    if (!slider) return;

    const controller = createImageZoom(slider);
    let timer: ReturnType<typeof setTimeout> | undefined;

    const scheduleRefresh = () => {
      if (timer) clearTimeout(timer);
      // The active-slide class is applied after Swiper emits `slideChange`.
      timer = setTimeout(() => controller.refresh(), 50);
    };

    const events = ['afterInit', 'slideChange', 'slideChangeTransitionEnd'];
    events.forEach((event) => slider.addEventListener(event, scheduleRefresh));
    window.addEventListener('resize', scheduleRefresh);

    const media = window.matchMedia?.('(min-width: 1024px)');
    media?.addEventListener?.('change', scheduleRefresh);

    const frame = requestAnimationFrame(scheduleRefresh);

    return () => {
      cancelAnimationFrame(frame);
      if (timer) clearTimeout(timer);
      events.forEach((event) => slider.removeEventListener(event, scheduleRefresh));
      window.removeEventListener('resize', scheduleRefresh);
      media?.removeEventListener?.('change', scheduleRefresh);
      controller.destroy();
    };
  }, [enabled, ready, sliderId]);
}
