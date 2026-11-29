import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { ArrowLeftIcon, ArrowRightIcon } from '../icons';
import { useDragScroll } from '../../hooks/useDragScroll';

export interface TestimonialItem {
  avatar?: string;
  name?: string;
  text?: string;
  stars?: number;
}

export interface TestimonialsCarouselProps {
  items: TestimonialItem[];
  title?: string;
  description?: string;
  /** Optional "View All" link shown beside the title. */
  displayAllUrl?: string;
  displayAllLabel?: string;
  renderItem: (item: TestimonialItem, index: number) => ReactNode;
}

/**
 * Horizontal card scroller for customer reviews — ~3.x cards per view, a
 * drag-scrollable row, and a progress bar + prev/next controls below. The
 * consuming block owns the card markup through `renderItem`; this component
 * only handles layout, dragging, snapping, progress and navigation.
 */
export function TestimonialsCarousel({
  items,
  title,
  description,
  displayAllUrl,
  displayAllLabel,
  renderItem,
}: TestimonialsCarouselProps) {
  const { t } = useTranslation();
  const scroller = useRef<HTMLDivElement>(null);
  const drag = useDragScroll(scroller);
  const [pos, setPos] = useState(0);
  const [thumb, setThumb] = useState(1);

  const sync = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setThumb(el.scrollWidth ? el.clientWidth / el.scrollWidth : 1);
    setPos(max > 0 ? Math.min(1, Math.abs(el.scrollLeft) / max) : 0);
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    // Measured after layout (and on every resize), so mounting doesn't force a synchronous reflow.
    if (typeof ResizeObserver === 'undefined') {
      sync();
      return;
    }
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => observer.disconnect();
  }, [sync, items]);

  const scrollByCard = (dir: number) => {
    const el = scroller.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-testimonial-card]');
    const step = (card?.offsetWidth || el.clientWidth * 0.8) + 24;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  if (!items.length) return null;

  const thumbWidth = Math.max(8, thumb * 100);

  return (
    <div className="s-testimonials">
      {(title || description || displayAllUrl) && (
        <div className="container">
          <div className="s-block__title">
            {(title || description) && (
              <div className="right-side">
                {title && <h2>{title}</h2>}
                {description && <p>{description}</p>}
              </div>
            )}
            {displayAllUrl && (
              <Link to={displayAllUrl} className="s-block__display-all">
                {displayAllLabel}
                <i className="sicon-arrow-left" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      )}

      <div
        ref={scroller}
        className="s-testimonials__scroller hide-scroll"
        onScroll={sync}
        {...drag}
      >
        {items.map((item, index) => (
          // A static settings list whose items have no id: see
          // .react-doctor/false-positives.md.
          // react-doctor-disable-next-line react-doctor/no-array-index-as-key
          <Fragment key={`${index}-${item.name ?? ''}`}>
            {renderItem(item, index)}
          </Fragment>
        ))}
      </div>

      <div className="container s-testimonials__controls">
        <div className="s-testimonials__progress" aria-hidden="true">
          <span
            className="s-testimonials__progress-thumb"
            style={{
              width: `${thumbWidth}%`,
              insetInlineStart: `${pos * (100 - thumbWidth)}%`,
            }}
          />
        </div>

        <div className="s-testimonials__nav">
          <button
            type="button"
            aria-label={t('blocks.home.reviews_prev', 'Previous')}
            onClick={() => scrollByCard(1)}
          >
            <ArrowRightIcon aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={t('blocks.home.reviews_next', 'Next')}
            onClick={() => scrollByCard(-1)}
          >
            <ArrowLeftIcon aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
