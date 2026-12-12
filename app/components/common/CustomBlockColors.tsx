import { darken, lighten } from "../../lib/themeColor";

const HEX_COLOR = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

const BORDER_STYLES = ['solid', 'dashed', 'dotted', 'double'] as const;

function safeColor(value: unknown): string | undefined {
  return typeof value === 'string' && HEX_COLOR.test(value.trim()) ? value.trim() : undefined;
}

/** Dropdown values can arrive as a string, `{ value }`, or `[{ value }]`. */
function dropdownValue(raw: unknown): string | undefined {
  const first = Array.isArray(raw) ? raw[0] : raw;
  const value =
    typeof first === 'string' ? first : (first as { value?: string } | undefined)?.value;
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function safeBorderWidth(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number.parseFloat(String(value ?? ''));
  if (!Number.isFinite(parsed)) return 2;
  return Math.min(50, Math.max(0, Math.round(parsed)));
}

function safeBorderStyle(value: unknown): string {
  const style = dropdownValue(value)?.toLowerCase();
  return (BORDER_STYLES as readonly string[]).includes(style ?? '') ? style! : 'solid';
}

/**
 * Applies a merchant's custom block colors (and optional top/bottom borders)
 * to the block's outer `<section>`.
 *
 * The section owns the background; symmetric padding inside the section gives
 * the colored band room above and below its content. Borders are set on the
 * section itself, so they land exactly on the section's own top/bottom edge
 * (above the padding), framing the whole colored band. Heading and
 * slider-navigation colours are overridden here because most heading
 * components set their own colour classes.
 */
export function CustomBlockColors({
  id,
  data,
  headingSelector = '.s-block__title h2, .s-slider-block__title h2',
}: {
  id: string;
  data: Record<string, unknown>;
  headingSelector?: string;
}) {
  const useColors = data.use_custom_colors === true;
  const background = useColors ? safeColor(data.custom_background_color) : undefined;
  const background_dark = background ? darken(background, 0.28) : null;
  const text = useColors ? safeColor(data.custom_text_color) : undefined;

  // Borders are part of the custom-colors option: they only apply when it is
  // on (the dashboard also only reveals the border fields then). They are set
  // on the section itself, above its padding, so they frame the colored band.
  const borderColor =
    useColors && data.use_custom_borders === true
      ? safeColor(data.custom_border_color)
      : undefined;
  const borderWidth = safeBorderWidth(data.custom_border_width);
  const borderStyle = safeBorderStyle(data.custom_border_style);

  if (!background && !text && !borderColor) return null;

  const rules: string[] = [];

  if (borderColor) {
    rules.push(`
      #${id} {
        border-top: ${borderWidth}px ${borderStyle} ${borderColor} !important;
        border-bottom: ${borderWidth}px ${borderStyle} ${borderColor} !important;
      }
    `);
  }

  if (background && background_dark) {
    rules.push(`
      #${id} {
        background-color: ${background} !important;
        padding-top: 1rem;
        padding-bottom: 1rem;
      }
      @media (min-width: 640px) {
        #${id} {
          padding-top: 2rem;
          padding-bottom: 2rem;
        }
      }
      #${id}:first-of-type {
        padding-top: 1.25rem;
      }
      #${id} .s-slider-nav-arrow {
        background-color: ${background} !important;
      }

      #${id} .dots-bg {
        background-image: 
          radial-gradient(
            circle at center,
            ${background_dark} 0.1rem,
            ${background} 0
          ),
          radial-gradient(
            circle at center, ${background_dark} 0.1rem, ${background} 0
          );

        background-size: 0.8rem 0.8rem !important;
        background-position: 0 0, 0.4rem 0.4rem !important;
      }
      #${id} .text-and-button__container {
        background-color: ${background} !important;
      }
    `);
  }

  if (text) {
    const headingSelectors = headingSelector
      .split(',')
      .map((selector) => selector.trim())
      .filter(Boolean)
      .map((selector) => `#${id} ${selector}`)
      .join(',\n');

    rules.push(`
      #${id} { color: ${text}; }
      ${headingSelectors} { color: ${text} !important; }
      #${id} .s-block__display-all,
      #${id} .s-slider-block__display-all { color: ${text} !important; }
      #${id} .s-slider-nav-arrow {
        color: ${text} !important;
        border-color: ${text} !important;
      }
      #${id} .s-slider-nav-arrow svg { fill: ${text} !important; }
      #${id} .text-and-button__container { border-color: ${text} !important; }
    `);
  }

  return <style dangerouslySetInnerHTML={{ __html: rules.join('\n') }} />;
}
