import { memo } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { SallaSlider } from '@salla.sa/twilight-components-react/slider';

interface LinkItem {
  url?: string;
  icon?: string;
  image?: string;
  title?: string;
  link_title?: string;
  link_subtitle?: string;
}

interface Category {
  url?: string;
  icon?: string;
  image?: string;
  name?: string;
}

export interface MainLinksProps {
  data: {
    links?: LinkItem[];
    categories?: Category[];
    show_cats?: boolean;
    show_controls?: boolean;
    auto_play?: boolean;
    is_slider?: boolean;
    rounded_links?: boolean;
    centered_force?: boolean;
    custom_classes?: string;
    vertical_links?: boolean;
    grayscale_links?: boolean;
    simplified_links?: boolean;
    merge_links_with_top_component?: boolean;
    title?: string;
    description?: string;
    position?: number;
    [key: string]: unknown;
  };
}

export const MainLinks = memo(function MainLinks({ data }: MainLinksProps) {
  const position = data.position ?? 0;

  const {
    links = [],
    categories = [],
    show_cats: showCats = false,
    show_controls: showControls = false,
    title,
  } = data;

  const items = showCats ? categories : links;
  if (!items.length) return null;

  return (
    <>
      <div className="container">
        <div className="s-block-main-links">
          {title && (
            <div className="s-block__title">
              <div className="right-side">
                <h2>{title}</h2>
              </div>
            </div>
          )}
          <div className={`s-block-main-links__slider${title ? ' has-block-title' : ''}`}>
            <SallaSlider
              type="carousel"
              controlsOuter
              showControls={showControls}
              id={`main-links-${position}`}
              // Links that fit without scrolling sit in the middle, not against the start edge.
              sliderConfig={{ watchOverflow: true, centerInsufficientSlides: true }}
            >
              <div slot="items">
                {items.map((item, index) => {
                  const itemTitle = showCats
                    ? (item as Category).name
                    : (item as LinkItem).title || (item as LinkItem).link_title;
                  const itemIcon = showCats ? (item as Category).icon : (item as LinkItem).icon;
                  const itemImage = showCats ? (item as Category).image : (item as LinkItem).image;
                  const itemUrl = item.url || '#';

                  if (!itemTitle && !showCats) return null;

                  // Twig's main-links tile: a square card with the image (when
                  // there is one) under a primary overlay and the label inside.
                  // Categories keep the overlay even without an image.
                  const hasOverlay = Boolean(itemImage) || showCats;

                  return (
                    <div
                      // A static settings list with no id; the url is used where one
                      // exists: see .react-doctor/false-positives.md.
                      // react-doctor-disable-next-line react-doctor/no-array-index-as-key
                      key={itemUrl === '#' ? index : itemUrl}
                      className="swiper-slide slide--one-eighth"
                    >
                      <Link
                        to={itemUrl}
                        className={`slide--cat-entry${hasOverlay ? ' slide--cat-entry--overlay' : ''}`}
                        style={
                          itemImage ? { backgroundImage: `url('${itemImage}')` } : undefined
                        }
                      >
                        {hasOverlay && (
                          <span className="slide--cat-entry__overlay" aria-hidden="true" />
                        )}
                        <span className="slide--cat-entry__content">
                          {!itemImage && itemIcon ? <i className={itemIcon} /> : null}
                          <span className="slide--cat-entry__label">{itemTitle}</span>
                        </span>
                      </Link>
                    </div>
                  );
                })}
              </div>
            </SallaSlider>
          </div>
        </div>
      </div>
    </>
  );
});
