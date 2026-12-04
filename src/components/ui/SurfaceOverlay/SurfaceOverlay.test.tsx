import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ThemeProvider } from "../../../theme";
import { SurfaceOverlay } from "./SurfaceOverlay";

describe("SurfaceOverlay", () => {
  it("renders non-interactive scanlines overlay with aria-hidden and reduced-motion safety", () => {
    const { container } = render(
      <ThemeProvider theme="retroterminal" mode="dark">
        <div className="relative">
          <SurfaceOverlay variant="scanlines" animated data-testid="scanlines" />
        </div>
      </ThemeProvider>,
    );

    const el = container.querySelector('[data-testid="scanlines"]');
    expect(el).toBeInTheDocument();
    expect(el).toHaveAttribute("aria-hidden", "true");
    expect(el).toHaveClass("dil-ui-scope", "pointer-events-none");
    expect(el?.className).toContain("motion-reduce:animate-none");
  });

  it("renders four precision corner brackets for variant=corners", () => {
    const { container } = render(
      <ThemeProvider theme="minimal" mode="light">
        <div className="relative">
          <SurfaceOverlay
            variant="corners"
            cornerSize={24}
            tone="border"
            data-testid="corners"
          />
        </div>
      </ThemeProvider>,
    );

    const el = container.querySelector('[data-testid="corners"]');
    expect(el).toBeInTheDocument();
    expect(el).toHaveAttribute("aria-hidden", "true");
    expect(el?.querySelectorAll("[data-dil-corner]")).toHaveLength(4);
  });

  it("renders vignette overlay with custom opacity and className", () => {
    const { container } = render(
      <ThemeProvider theme="nordic" mode="dark">
        <div className="relative">
          <SurfaceOverlay
            variant="vignette"
            opacity={0.4}
            className="custom-vignette"
            data-testid="vignette"
          />
        </div>
      </ThemeProvider>,
    );

    const el = container.querySelector('[data-testid="vignette"]') as HTMLElement | null;
    expect(el).toBeInTheDocument();
    expect(el).toHaveClass("dil-ui-scope", "pointer-events-none", "custom-vignette");
    expect(el?.style.opacity).toBe("0.4");
  });
});
