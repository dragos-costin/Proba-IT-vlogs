import { useState, useEffect } from "react";
import VlogCard from "./VlogCard";

export default function VlogSection({
  title,
  sectionClass,
  desktopListClass,
  emptyText,
  vlogs,
  resetKey,
  prevAriaLabel,
  nextAriaLabel,
  cardProps,
}) {
  const [carouselIndex, setCarouselIndex] = useState(0);

  useEffect(() => {
    setCarouselIndex(0);
  }, [resetKey]);

  const safeIndex = vlogs.length > 0 ? carouselIndex % vlogs.length : 0;

  const handlePrev = () => {
    setCarouselIndex((prev) => (prev - 1 + vlogs.length) % vlogs.length);
  };

  const handleNext = () => {
    setCarouselIndex((prev) => (prev + 1) % vlogs.length);
  };

  return (
    <section className={`feed-section ${sectionClass}`}>
      <h2 className="feed-section-title">{title}</h2>

      {vlogs.length === 0 ? (
        <p className="feed-empty-text">{emptyText}</p>
      ) : (
        <>
          <div className={desktopListClass}>
            {vlogs.map((vlog) => (
              <VlogCard key={vlog._id} vlog={vlog} {...cardProps} />
            ))}
          </div>

          <div className="feed-mobile-carousel">
            <button
              type="button"
              className="carousel-arrow-btn"
              onClick={handlePrev}
              aria-label={prevAriaLabel}
            >
              ‹
            </button>
            <div className="carousel-slide">
              <VlogCard vlog={vlogs[safeIndex]} {...cardProps} />
            </div>
            <button
              type="button"
              className="carousel-arrow-btn"
              onClick={handleNext}
              aria-label={nextAriaLabel}
            >
              ›
            </button>
          </div>
        </>
      )}
    </section>
  );
}
