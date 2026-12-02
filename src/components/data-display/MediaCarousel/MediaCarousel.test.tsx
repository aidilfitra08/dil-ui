import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "../../../theme";
import { MediaCarousel } from "./MediaCarousel";
import type { MediaCarouselItem } from "./MediaCarousel.types";

const sampleItems: MediaCarouselItem[] = [
  { id: "one", src: "/slide-1.png", alt: "Dashboard overview", caption: "Overview view" },
  { id: "two", src: "/slide-2.png", alt: "Analytics report", caption: "Analytics view" },
  { id: "three", src: "/slide-3.png", alt: "Settings panel" },
];

describe("MediaCarousel", () => {
  it("renders nothing when items is empty", () => {
    const { container } = render(
      <ThemeProvider theme="editorial" mode="light">
        <MediaCarousel items={[]} />
      </ThemeProvider>,
    );
    expect(container.querySelector('[aria-roledescription="carousel"]')).toBeNull();
  });

  it("renders a single item without navigation controls or indicators", () => {
    render(
      <ThemeProvider theme="editorial" mode="light">
        <MediaCarousel items={[sampleItems[0]]} label="Single project" />
      </ThemeProvider>,
    );

    expect(screen.getByRole("region", { name: "Single project" })).toBeInTheDocument();
    expect(screen.getByAltText("Dashboard overview")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /previous/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /next/i })).toBeNull();
  });

  it("navigates with buttons, indicator dots, and ArrowLeft/ArrowRight/Home/End keys", () => {
    render(
      <ThemeProvider theme="retroterminal" mode="dark">
        <MediaCarousel items={sampleItems} label="Project screenshots" showCounter />
      </ThemeProvider>,
    );

    const region = screen.getByRole("region", { name: "Project screenshots" });
    expect(region).toHaveAttribute("aria-roledescription", "carousel");
    expect(screen.getByAltText("Dashboard overview")).toBeInTheDocument();
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
    expect(screen.getByText("Overview view")).toBeInTheDocument();

    // Next button
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(screen.getByAltText("Analytics report")).toBeInTheDocument();
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Go to slide 2" })).toHaveAttribute(
      "aria-current",
      "true",
    );

    // Keyboard End -> last slide
    fireEvent.keyDown(region, { key: "End" });
    expect(screen.getByAltText("Settings panel")).toBeInTheDocument();

    // Keyboard ArrowRight wraps to first slide when loop=true (default)
    fireEvent.keyDown(region, { key: "ArrowRight" });
    expect(screen.getByAltText("Dashboard overview")).toBeInTheDocument();

    // Keyboard ArrowLeft wraps to last slide when loop=true
    fireEvent.keyDown(region, { key: "ArrowLeft" });
    expect(screen.getByAltText("Settings panel")).toBeInTheDocument();

    // Keyboard Home -> first slide
    fireEvent.keyDown(region, { key: "Home" });
    expect(screen.getByAltText("Dashboard overview")).toBeInTheDocument();

    // Direct dot selection
    fireEvent.click(screen.getByRole("button", { name: "Go to slide 3" }));
    expect(screen.getByAltText("Settings panel")).toBeInTheDocument();
  });

  it("respects loop=false boundaries and disables boundary buttons", () => {
    render(
      <ThemeProvider theme="neobrutalism" mode="light">
        <MediaCarousel items={sampleItems} loop={false} />
      </ThemeProvider>,
    );

    const prevButton = screen.getByRole("button", { name: "Previous slide" });
    const nextButton = screen.getByRole("button", { name: "Next slide" });
    expect(prevButton).toBeDisabled();
    expect(nextButton).not.toBeDisabled();

    fireEvent.click(nextButton);
    fireEvent.click(nextButton);
    expect(screen.getByAltText("Settings panel")).toBeInTheDocument();
    expect(nextButton).toBeDisabled();
    expect(prevButton).not.toBeDisabled();
  });

  it("supports controlled index + onIndexChange and custom renderSlide", () => {
    const handleIndexChange = vi.fn();
    render(
      <ThemeProvider theme="glassmorphism" mode="light">
        <MediaCarousel
          items={sampleItems}
          index={1}
          onIndexChange={handleIndexChange}
          renderSlide={(item, idx) => (
            <div data-testid="custom-slide">
              {idx}:{item.alt}
            </div>
          )}
        />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("custom-slide")).toHaveTextContent("1:Analytics report");
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(handleIndexChange).toHaveBeenCalledWith(2);
    // Controlled prop did not change, so slide stays at 1
    expect(screen.getByTestId("custom-slide")).toHaveTextContent("1:Analytics report");
  });
});
