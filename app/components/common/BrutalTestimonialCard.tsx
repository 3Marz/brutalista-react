import { SallaRatingStars } from '@salla.sa/twilight-components-react/rating-stars';
import type { TestimonialItem } from './TestimonialsCarousel';

/** Shared brutal review card used by both testimonial blocks. */
export function BrutalTestimonialCard({
  item,
  index,
}: {
  item: TestimonialItem;
  index: number;
}) {
  const name = item.name?.trim();

  return (
    <article className="s-reviews-testimonial" data-testimonial-card>
      <span className="s-reviews-testimonial__icon" aria-hidden="true">
        <i className="sicon-quote ltr:rotate-180" />
        <i className="sicon-quote rtl:rotate-180" />
      </span>

      {item.avatar && (
        <div className="s-reviews-testimonial__avatar">
          <img
            src={item.avatar}
            alt={name || `testimonial-${index}`}
            width={96}
            height={96}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </div>
      )}

      <div className="s-reviews-testimonial__inner">
        <div className="s-reviews-testimonial__text">
          <p>{item.text}</p>
          <div className="s-reviews-testimonial__name_wrapper">
            <div className="s-reviews-testimonial__rating">
              <SallaRatingStars value={Number(item.stars) || 0} />
            </div>
            <div className="s-reviews-testimonial__info">
              <h2>{name}</h2>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
