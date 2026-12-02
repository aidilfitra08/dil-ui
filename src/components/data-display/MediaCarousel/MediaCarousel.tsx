import {
  forwardRef,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import { ChevronLeft } from "../../../icons/ChevronLeft";
import { ChevronRight } from "../../../icons/ChevronRight";
import { cn } from "../../../lib/utils";
import { IconButton } from "../../actions/IconButton";
import type { MediaCarouselProps } from "./MediaCarousel.types";

const SWIPE_THRESHOLD_PX = 40;

function clampIndex(value: number, count: number): number {
  if (count <= 0) return 0;
  return Math.min(count - 1, Math.max(0, value));
}

export const MediaCarousel = forwardRef<HTMLDivElement, MediaCarouselProps>(
  function MediaCarousel(
    {
      items,
      label = "Media gallery",
      defaultIndex = 0,
      index: controlledIndex,
      onIndexChange,
      loop = true,
      showIndicators = true,
      showCounter = false,
      renderSlide,
      imageClassName,
      previousLabel = "Previous slide",
      nextLabel = "Next slide",
      className,
      onKeyDown,
      onPointerDown,
      onPointerUp,
      ...props
    },
    ref,
  ) {
    const count = items.length;
    const isControlled = controlledIndex !== undefined;
    const [uncontrolledIndex, setUncontrolledIndex] = useState(() =>
      clampIndex(defaultIndex, count),
    );
    const [announcement, setAnnouncement] = useState("");
    const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

    if (count === 0) {
      return null;
    }

    const activeIndex = clampIndex(
      isControlled ? controlledIndex : uncontrolledIndex,
      count,
    );
    const activeItem = items[activeIndex];
    const hasMultiple = count > 1;
    const isAtStart = !loop && activeIndex === 0;
    const isAtEnd = !loop && activeIndex === count - 1;

    const navigateTo = (target: number) => {
      if (!hasMultiple) return;
      const next = loop
        ? ((target % count) + count) % count
        : clampIndex(target, count);
      if (next === activeIndex) return;
      if (!isControlled) {
        setUncontrolledIndex(next);
      }
      setAnnouncement(`Slide ${next + 1} of ${count}: ${items[next].alt}`);
      onIndexChange?.(next);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || !hasMultiple) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        navigateTo(activeIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        navigateTo(activeIndex + 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        navigateTo(0);
      } else if (event.key === "End") {
        event.preventDefault();
        navigateTo(count - 1);
      }
    };

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
      onPointerDown?.(event);
      if (!hasMultiple || event.pointerType === "mouse") return;
      swipeStartRef.current = { x: event.clientX, y: event.clientY };
    };

    const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
      onPointerUp?.(event);
      const start = swipeStartRef.current;
      swipeStartRef.current = null;
      if (!start || !hasMultiple) return;

      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
        navigateTo(dx < 0 ? activeIndex + 1 : activeIndex - 1);
      }
    };

    return (
      <div
        ref={ref}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className={cn(
          "dil-ui-scope group/carousel relative overflow-hidden rounded-[var(--dil-radius-md)] border border-[var(--dil-color-border)] bg-[var(--dil-color-surface)] text-[var(--dil-color-text)]",
          className,
        )}
        {...props}
      >
        <figure
          role="group"
          aria-roledescription="slide"
          aria-label={`${activeIndex + 1} of ${count}`}
          className="m-0 w-full"
        >
          <div className="relative w-full">
            {renderSlide ? (
              renderSlide(activeItem, activeIndex)
            ) : (
              <img
                src={activeItem.src}
                alt={activeItem.alt}
                loading="lazy"
                className={cn(
                  "block h-56 w-full object-cover transition-transform duration-300 motion-reduce:transition-none",
                  imageClassName,
                )}
              />
            )}

            {hasMultiple && showCounter ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-2.5 rounded-[var(--dil-radius-sm)] border border-[var(--dil-color-border)] bg-[var(--dil-color-surface)] px-2 py-0.5 text-(length:--dil-font-xs) font-(--dil-font-weight-semibold) text-[var(--dil-color-text)] shadow-(--dil-shadow-xs)"
              >
                {activeIndex + 1} / {count}
              </span>
            ) : null}

            {hasMultiple ? (
              <>
                <IconButton
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isAtStart}
                  onClick={() => navigateTo(activeIndex - 1)}
                  aria-label={previousLabel}
                  icon={
                    <ChevronLeft
                      size={18}
                      aria-hidden="true"
                      fill="currentColor"
                      className="fill-current"
                    />
                  }
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-[var(--dil-color-surface)]/95 text-[var(--dil-color-text)] opacity-100 shadow-(--dil-shadow-sm) transition-opacity duration-200 motion-reduce:transition-none md:opacity-90 md:group-hover/carousel:opacity-100 md:group-focus-within/carousel:opacity-100"
                />
                <IconButton
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isAtEnd}
                  onClick={() => navigateTo(activeIndex + 1)}
                  aria-label={nextLabel}
                  icon={
                    <ChevronRight
                      size={18}
                      aria-hidden="true"
                      fill="currentColor"
                      className="fill-current"
                    />
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-[var(--dil-color-surface)]/95 text-[var(--dil-color-text)] opacity-100 shadow-(--dil-shadow-sm) transition-opacity duration-200 motion-reduce:transition-none md:opacity-90 md:group-hover/carousel:opacity-100 md:group-focus-within/carousel:opacity-100"
                />
              </>
            ) : null}

            {hasMultiple && showIndicators ? (
              <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[var(--dil-color-border)] bg-[var(--dil-color-surface)]/90 px-2 py-0.5 shadow-(--dil-shadow-xs)">
                {items.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id ?? `${item.src}-${idx}`}
                      type="button"
                      onClick={() => navigateTo(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      aria-current={isActive ? "true" : undefined}
                      className="inline-flex h-6 min-w-6 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dil-color-primary-text)]"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "block h-2 rounded-full transition-all duration-200 motion-reduce:transition-none",
                          isActive
                            ? "w-5 bg-[var(--dil-color-primary)]"
                            : "w-2 bg-[var(--dil-color-muted)] opacity-60 hover:opacity-100",
                        )}
                      />
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {activeItem.caption ? (
            <figcaption className="border-t border-[var(--dil-color-border)] bg-[var(--dil-color-surface-subtle)] px-3.5 py-2 text-(length:--dil-font-xs) text-[var(--dil-color-muted-text)]">
              {activeItem.caption}
            </figcaption>
          ) : null}
        </figure>

        <span className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </span>
      </div>
    );
  },
);

MediaCarousel.displayName = "MediaCarousel";
