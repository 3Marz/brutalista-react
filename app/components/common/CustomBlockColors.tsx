import { darken, lighten } from "../../lib/themeColor";

const HEX_COLOR = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

function safeColor(value: unknown): string | undefined {
  return typeof value === 'string' && HEX_COLOR.test(value.trim()) ? value.trim() : undefined;
}

/**
 * Applies a merchant's custom block colors to the block's outer `<section>`.
 *
 * The section owns the background, so the top margin is covered with a
 * matching upward box-shadow instead of changing the block's spacing. Heading
 * and slider-navigation colours are overridden here because most heading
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
  if (data.use_custom_colors !== true) return null;

  const background = safeColor(data.custom_background_color);
  const background_dark = background ? darken(background, 0.28) : null;
  const text = safeColor(data.custom_text_color);
  if (!background && !text) return null;

  const rules: string[] = [];

  if (background && background_dark) {
    rules.push(`
      #${id} {
        background-color: ${background} !important;
        box-shadow: 0 -1rem 0 0 ${background} !important;
        padding-bottom: 1rem;
      }
      @media (min-width: 640px) {
        #${id} { 
          box-shadow: 0 -2rem 0 0 ${background} !important;
          padding-bottom: 2rem;
        }
      }
      #${id}:first-of-type {
        box-shadow: 0 -1.25rem 0 0 ${background} !important;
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
