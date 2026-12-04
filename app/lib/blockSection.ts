/**
 * Stable id for a home block's outer `<section>`, shared by the renderer config
 * and the component.
 *
 * The renderer config receives the block data without the component-only
 * `position` field, so the component key is the common identifier.
 */
export function blockSectionId(path: string, data: Record<string, unknown>): string {
  const key = typeof data.key === 'string' && data.key ? data.key : 'block';
  return `home-block-${path}-${key}`;
}
