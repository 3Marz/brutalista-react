import { Fragment, useRef, type ReactNode } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { KeyboardArrowLeftIcon, KeyboardArrowRightIcon } from '../icons';
import { useDragScroll } from '../../hooks/useDragScroll';

export interface TestimonialItem {
  avatar?: string;
  name?: string;
  text?: string;
  stars?: number;
}

export interface TestimonialsCarouselProps {
  items: TestimonialItem[];
  blockTitle?: string;
  description?: string;
  /** Optional "View All" link shown beside the title. */
  displayAllUrl?: string;
  displayAllLabel?: string;
  renderItem: (item: TestimonialItem, index: number) => ReactNode;
}

/**
 * Horizontal card scroller for customer reviews — ~3.x cards per view, a
 * drag-scrollable row, and the shared slider header with prev/next arrows.
 * The consuming block owns the card markup through `renderItem`; this
 * component only handles layout, dragging, snapping and navigation.
 */
export function TestimonialsCarousel({
  items,
  blockTitle,
  description,
  displayAllUrl,
  displayAllLabel,
  renderItem,
}: TestimonialsCarouselProps) {
  const { t } = useTranslation();
  const scroller = useRef<HTMLDivElement>(null);
  const drag = useDragScroll(scroller);

  const scrollByCard = (dir: number) => {
    const el = scroller.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-testimonial-card]');
    const step = (card?.offsetWidth || el.clientWidth * 0.8) + 24;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  if (!items.length) return null;

  return (
    <div className="s-testimonials">
      <div className="container">
        <div className="s-slider-block__title s-slider-block__title--split">
          <div className="s-slider-block__title-right">
            {blockTitle && <h2>{blockTitle}</h2>}
            {description && <p>{description}</p>}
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
                aria-label={t('blocks.home.reviews_prev', 'Previous')}
                className="s-slider-prev s-slider-nav-arrow"
                onClick={() => scrollByCard(1)}
              >
                <KeyboardArrowRightIcon aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={t('blocks.home.reviews_next', 'Next')}
                className="s-slider-next s-slider-nav-arrow"
                onClick={() => scrollByCard(-1)}
              >
                <KeyboardArrowLeftIcon aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div
        ref={scroller}
        className="s-testimonials__scroller hide-scroll"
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
    </div>
  );
}
