/**
 * Merchant-selectable Lenis smoothness.
 *
 * `none` keeps the browser's native scrolling. `mid` and `high` mount Lenis
 * with a wheel `lerp`; a lower lerp means more smoothing.
 */
export const SMOOTH_SCROLL_LEVELS = ['none', 'mid', 'high'] as const;
export type SmoothScrollLevel = (typeof SMOOTH_SCROLL_LEVELS)[number];

/** Wheel lerp per level; Lenis' own default is `0.1`. */
export const smoothScrollOptions: Record<Exclude<SmoothScrollLevel, 'none'>, { lerp: number }> = {
  mid: { lerp: 0.12 },
  high: { lerp: 0.06 },
};

/** Read the `smooth_scroll` dropdown setting (string, or `[{value}]`). */
export function smoothScrollLevel(raw: unknown): SmoothScrollLevel {
  const first = Array.isArray(raw) ? raw[0] : raw;
  const value =
    typeof first === 'string' ? first : (first as { value?: string } | undefined)?.value;
  return (SMOOTH_SCROLL_LEVELS as readonly string[]).includes(value ?? '')
    ? (value as SmoothScrollLevel)
    : 'none';
}
