import { useRef } from 'react';
import type { ReactNode } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { KeyboardArrowLeftIcon, KeyboardArrowRightIcon } from '../icons';
import { useDragScroll } from '../../hooks/useDragScroll';

export interface ScrollCarouselProps {
  children: ReactNode;
  /** Extra class on the scroll track. */
  className?: string;
  blockTitle?: string;
  displayAllUrl?: string;
  displayAllLabel?: string;
  prevLabel: string;
  nextLabel: string;
}

/**
 * Horizontal scroller with the shared slider header (title + arrows) — the
 * mechanism behind the testimonials and products carousels. Mouse drag and
 * native touch momentum move the row; navigation sits above it.
 */
export function ScrollCarousel({
  children,
  className = '',
  blockTitle,
  displayAllUrl,
  displayAllLabel,
  prevLabel,
  nextLabel,
}: ScrollCarouselProps) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useDragScroll(track);

  const step = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const amount = (first?.offsetWidth || el.clientWidth * 0.8) + 24;
    el.scrollBy({ left: dir * amount, behavior: 'smooth' });
  };

  return (
    <div className="scroll-carousel">
      <div className="container">
        <div className="s-slider-block__title s-slider-block__title--split">
          <div className="s-slider-block__title-right">
            {blockTitle && <h2>{blockTitle}</h2>}
          </div>

          <div className="s-slider-block__title-left">
            {displayAllUrl && (
              <Link to={displayAllUrl} className="s-block__display-all">
                {displayAllLabel}
                <i className="sicon-arrow-left" aria-hidden="true" />
              </Link>
            )}

            <div className="s-slider-block__title-nav">
              <button
                type="button"
                aria-label={prevLabel}
                className="s-slider-prev s-slider-nav-arrow"
                onClick={() => step(1)}
              >
                <KeyboardArrowRightIcon aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={nextLabel}
                className="s-slider-next s-slider-nav-arrow"
                onClick={() => step(-1)}
              >
                <KeyboardArrowLeftIcon aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div
        ref={track}
        className={`scroll-carousel__track hide-scroll ${className}`.trim()}
        {...drag}
      >
        {children}
      </div>
    </div>
  );
}
