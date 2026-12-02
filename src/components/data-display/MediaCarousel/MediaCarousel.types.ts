import type { HTMLAttributes, ReactNode } from "react";

export interface MediaCarouselItem {
  id?: string;
  src: string;
  alt: string;
  caption?: string;
}

export interface MediaCarouselProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  items: ReadonlyArray<MediaCarouselItem>;
  /** Accessible name for the carousel region (defaults to "Media gallery"). */
  label?: string;
  /** Initial active slide index when uncontrolled (defaults to 0). */
  defaultIndex?: number;
  /** Controlled active slide index. */
  index?: number;
  /** Fired whenever the active slide index changes. */
  onIndexChange?: (index: number) => void;
  /** Wrap from last slide to first and vice versa (defaults to true). */
  loop?: boolean;
  /** Show bottom slide indicator dots when there are multiple items (defaults to true). */
  showIndicators?: boolean;
  /** Show slide counter badge e.g. "1 / 3" when there are multiple items (defaults to false). */
  showCounter?: boolean;
  /** Custom slide renderer (e.g. for Next.js <Image> or video). Falls back to <img>. */
  renderSlide?: (item: MediaCarouselItem, index: number) => ReactNode;
  /** Optional className applied to the default <img> element. */
  imageClassName?: string;
  /** Accessible label for the previous slide button (defaults to "Previous slide"). */
  previousLabel?: string;
  /** Accessible label for the next slide button (defaults to "Next slide"). */
  nextLabel?: string;
}
