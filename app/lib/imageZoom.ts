const DESKTOP_QUERY = '(min-width: 1024px)';
const GLASS_ZOOM = 2;

function isDesktop(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.(DESKTOP_QUERY).matches ?? window.innerWidth >= 1024;
}

function pointerPosition(event: MouseEvent | TouchEvent) {
  const point = 'touches' in event ? event.touches[0] : event;
  return point ? { x: point.clientX, y: point.clientY } : null;
}

/**
 * Product-gallery magnifier, ported from the Twig theme's `image-zoom.js`.
 *
 * Only the active image slide gets a glass. The controller is idempotent:
 * `refresh()` removes any previous glass and re-creates it for the current
 * slide, so it can be called on init, slide change and resize. `destroy()`
 * removes the glass and every listener.
 */
export function createImageZoom(slider: HTMLElement, zoom = GLASS_ZOOM) {
  let glass: HTMLDivElement | null = null;
  let image: HTMLImageElement | null = null;
  let wrapper: HTMLElement | null = null;
  let onMove: ((event: MouseEvent | TouchEvent) => void) | null = null;
  let onImageLoad: (() => void) | null = null;

  const remove = () => {
    if (image && onMove) {
      image.removeEventListener('mousemove', onMove);
      image.removeEventListener('touchmove', onMove);
    }
    if (glass && onMove) {
      glass.removeEventListener('mousemove', onMove);
      glass.removeEventListener('touchmove', onMove);
    }
    if (image && onImageLoad) image.removeEventListener('load', onImageLoad);
    glass?.remove();
    glass = null;
    image = null;
    wrapper = null;
    onMove = null;
    onImageLoad = null;
  };

  const refresh = () => {
    remove();
    if (!isDesktop()) return;

    // The active class can be on the `.magnify-wrapper` anchor itself (our
    // markup) or on an ancestor slide, depending on how Stencil wraps slots.
    const activeWrapper = [...slider.querySelectorAll<HTMLElement>('.magnify-wrapper')].find(
      (element) =>
        element.classList.contains('swiper-slide-active') ||
        Boolean(element.closest('.swiper-slide-active'))
    );
    const activeImage = activeWrapper?.querySelector<HTMLImageElement>('img');
    if (!activeImage || !activeWrapper) return;
    // Videos and 3D models are not images to magnify.
    if (activeImage.closest('.video-entry, .model-entry')) return;

    const host = activeWrapper;

    image = activeImage;
    wrapper = host;
    glass = document.createElement('div');
    glass.className = 'img-magnifier-glass';
    host.append(glass);

    const update = () => {
      if (!glass || !image || !wrapper) return;
      const imageRect = image.getBoundingClientRect();
      glass.style.backgroundImage = `url("${image.currentSrc || image.src}")`;
      glass.style.backgroundRepeat = 'no-repeat';
      glass.style.backgroundSize = `${imageRect.width * zoom}px ${imageRect.height * zoom}px`;
    };

    const move = (event: MouseEvent | TouchEvent) => {
      if (!glass || !image || !wrapper) return;
      const point = pointerPosition(event);
      if (!point) return;
      event.preventDefault();

      const imageRect = image.getBoundingClientRect();
      const wrapperRect = wrapper.getBoundingClientRect();
      const half = glass.offsetWidth / 2;
      const border = 3;
      let x = point.x - imageRect.left;
      let y = point.y - imageRect.top;

      // Keep the glass centre inside the image, leaving a small edge margin.
      const edgeX = half / zoom;
      const edgeY = half / zoom;
      x = Math.min(Math.max(x, edgeX), imageRect.width - edgeX);
      y = Math.min(Math.max(y, edgeY), imageRect.height - edgeY);

      glass.style.left = `${imageRect.left - wrapperRect.left + x - half}px`;
      glass.style.top = `${imageRect.top - wrapperRect.top + y - half}px`;
      glass.style.backgroundPosition = `-${x * zoom - half + border}px -${
        y * zoom - half + border
      }px`;
    };

    onMove = move;
    onImageLoad = update;
    image.addEventListener('mousemove', move);
    image.addEventListener('touchmove', move, { passive: false });
    image.addEventListener('load', update);
    glass.addEventListener('mousemove', move);
    glass.addEventListener('touchmove', move, { passive: false });
    update();
  };

  return { refresh, destroy: remove };
}
