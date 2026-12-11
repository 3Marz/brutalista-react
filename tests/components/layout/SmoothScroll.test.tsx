import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { SmoothScroll } from '../../../app/components/layout/SmoothScroll';
import { smoothScrollLevel } from '../../../app/lib/smoothScroll';

const state = {
  settings: {} as Record<string, unknown>,
  pathname: '/ar',
};

const lenisState = vi.hoisted(() => ({
  instances: [] as { destroy: ReturnType<typeof vi.fn>; reset: ReturnType<typeof vi.fn> }[],
  ctor: vi.fn(),
}));

vi.mock('lenis', () => ({ default: lenisState.ctor }));
vi.mock('lenis/dist/lenis.css', () => ({}));

vi.mock('@tanstack/react-router', () => ({
  useRouterState: ({ select }: { select: (s: unknown) => unknown }) =>
    select({ location: { pathname: state.pathname } }),
}));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: { settings: state.settings } }),
}));

beforeEach(() => {
  state.settings = {};
  state.pathname = '/ar';
  lenisState.instances = [];
  lenisState.ctor.mockClear();
  lenisState.ctor.mockImplementation(function () {
    const instance = { destroy: vi.fn(), reset: vi.fn() };
    lenisState.instances.push(instance);
    return instance;
  });
});

describe('smoothScrollLevel', () => {
  it('reads the dropdown value and falls back to no smoothing', () => {
    expect(smoothScrollLevel(undefined)).toBe('none');
    expect(smoothScrollLevel('mid')).toBe('mid');
    expect(smoothScrollLevel([{ value: 'high' }])).toBe('high');
    expect(smoothScrollLevel('nope')).toBe('none');
  });
});

describe('SmoothScroll', () => {
  it('mounts nothing for no smoothing', async () => {
    state.settings = { smooth_scroll: 'none' };
    render(<SmoothScroll />);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(lenisState.ctor).not.toHaveBeenCalled();
  });

  it('mounts Lenis with the selected wheel lerp', async () => {
    state.settings = { smooth_scroll: 'mid' };
    render(<SmoothScroll />);
    await waitFor(() => expect(lenisState.instances).toHaveLength(1));
    expect(lenisState.ctor).toHaveBeenCalledWith(
      expect.objectContaining({ autoRaf: true, lerp: 0.12 })
    );

    state.settings = { smooth_scroll: 'high' };
    render(<SmoothScroll />);
    await waitFor(() => expect(lenisState.instances).toHaveLength(2));
    expect(lenisState.ctor).toHaveBeenLastCalledWith(
      expect.objectContaining({ autoRaf: true, lerp: 0.06 })
    );
  });

  it('destroys Lenis when the level turns off', async () => {
    state.settings = { smooth_scroll: 'high' };
    const { rerender } = render(<SmoothScroll />);
    await waitFor(() => expect(lenisState.instances).toHaveLength(1));

    state.settings = { smooth_scroll: 'none' };
    rerender(<SmoothScroll />);
    await waitFor(() => expect(lenisState.instances[0].destroy).toHaveBeenCalled());
  });
});
