import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createImageZoom } from '../../app/lib/imageZoom';

function buildSlider({ video = false } = {}) {
  document.body.innerHTML = `
    <div id="slider">
      <div class="swiper-slide-active">
        <a class="magnify-wrapper${video ? ' video-entry' : ''}">
          <div><img id="zoom-image" src="https://cdn.test/product.jpg" /></div>
        </a>
      </div>
    </div>
  `;
  const slider = document.getElementById('slider') as HTMLElement;
  const image = document.getElementById('zoom-image') as HTMLImageElement;
  image.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 400, height: 300, right: 400, bottom: 300 }) as DOMRect;
  return { slider, image };
}

beforeEach(() => {
  document.body.innerHTML = '';
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('createImageZoom', () => {
  it('adds one magnifier glass to the active image slide', () => {
    const { slider } = buildSlider();
    const controller = createImageZoom(slider);
    controller.refresh();

    const glass = slider.querySelector('.img-magnifier-glass');
    expect(glass).toBeTruthy();
    expect(slider.querySelectorAll('.img-magnifier-glass')).toHaveLength(1);
    controller.destroy();
    expect(slider.querySelector('.img-magnifier-glass')).toBeNull();
  });

  it('refreshing replaces the glass instead of duplicating it', () => {
    const { slider } = buildSlider();
    const controller = createImageZoom(slider);
    controller.refresh();
    controller.refresh();

    expect(slider.querySelectorAll('.img-magnifier-glass')).toHaveLength(1);
    controller.destroy();
  });

  it('finds the active slide when the active class is on the wrapper itself', () => {
    document.body.innerHTML = `
      <div id="slider">
        <a class="swiper-slide-active magnify-wrapper">
          <div><img id="zoom-image" src="https://cdn.test/product.jpg" /></div>
        </a>
      </div>
    `;
    const slider = document.getElementById('slider') as HTMLElement;
    const image = document.getElementById('zoom-image') as HTMLImageElement;
    image.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 400, height: 300, right: 400, bottom: 300 }) as DOMRect;

    const controller = createImageZoom(slider);
    controller.refresh();
    expect(slider.querySelector('.img-magnifier-glass')).toBeTruthy();
    controller.destroy();
  });

  it('skips video slides', () => {
    const { slider } = buildSlider({ video: true });
    const controller = createImageZoom(slider);
    controller.refresh();

    expect(slider.querySelector('.img-magnifier-glass')).toBeNull();
    controller.destroy();
  });
});
