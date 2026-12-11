import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, waitFor, cleanup } from '@testing-library/react';
import { SectionTitleReveal } from '../../../app/components/layout/SectionTitleReveal';

const state = { settings: {} as Record<string, unknown> };

class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];

  callback: IntersectionObserverCallback;
  options: IntersectionObserverInit | undefined;
  observed: Element[] = [];
  disconnected = false;

  constructor(
    callback: IntersectionObserverCallback,
    options?: IntersectionObserverInit
  ) {
    this.callback = callback;
    this.options = options;
    FakeIntersectionObserver.instances.push(this);
  }

  observe(target: Element) {
    this.observed.push(target);
  }

  unobserve(target: Element) {
    this.observed = this.observed.filter((el) => el !== target);
  }

  disconnect() {
    this.disconnected = true;
  }
}

beforeEach(() => {
  state.settings = {};
  FakeIntersectionObserver.instances = [];
  document.body.innerHTML = '';
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
});

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: { settings: state.settings } }),
}));

afterEach(() => {
  cleanup();
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

describe('SectionTitleReveal', () => {
  it('marks block and slider titles for reveal', () => {
    document.body.innerHTML = `
      <section><div class="s-block__title"><h2>Block title</h2></div></section>
      <salla-slider><div class="s-slider-block__title"><h2>Slider title</h2></div></salla-slider>
      <p>Not a title</p>
    `;

    render(<SectionTitleReveal />);

    const titles = [...document.querySelectorAll('h2')];
    expect(titles.map((el) => el.className)).toEqual(['', '']);
    expect(FakeIntersectionObserver.instances[0].observed).toEqual(titles);
  });

  it('reveals a title when it enters the viewport', () => {
    document.body.innerHTML =
      '<section><div class="s-block__title"><h2>Block title</h2></div></section>';

    render(<SectionTitleReveal />);
    const title = document.querySelector('h2')!;
    const observer = FakeIntersectionObserver.instances[0];

    observer.callback(
      [
        {
          isIntersecting: true,
          target: title,
        } as unknown as IntersectionObserverEntry,
      ],
      observer as unknown as IntersectionObserver
    );

    expect(title.classList.contains('is-revealed')).toBe(true);
    expect(observer.observed).not.toContain(title);
  });

  it('mounts nothing and clears the pre-paint class when title reveal is disabled', () => {
    state.settings = { enable_title_reveal: false };
    document.body.innerHTML =
      '<section><div class="s-block__title"><h2>Block title</h2></div></section>';
    document.documentElement.classList.add('section-title-reveal-js');

    render(<SectionTitleReveal />);
    expect(FakeIntersectionObserver.instances).toHaveLength(0);
    expect(document.documentElement.classList.contains('section-title-reveal-js')).toBe(false);
  });

  it('picks up titles added by lazy home blocks', async () => {
    document.body.innerHTML = '<main></main>';

    render(<SectionTitleReveal />);
    const title = document.createElement('h2');
    title.textContent = 'Late title';
    const wrapper = document.createElement('div');
    wrapper.className = 's-block__title';
    wrapper.append(title);
    document.querySelector('main')!.append(wrapper);

    await waitFor(() =>
      expect(FakeIntersectionObserver.instances[0].observed).toContain(title)
    );
    expect(title.classList.contains('is-revealed')).toBe(false);
  });
});
