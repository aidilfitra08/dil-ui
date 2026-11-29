import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Typewriter } from "./Typewriter";

describe("Typewriter", () => {
  it("sets intrinsic ch width and steps from text length by default", () => {
    render(<Typewriter text="Backend Engineer" />);
    const el = screen.getByText("Backend Engineer");
    expect(el.style.width).toBe("16ch");
    expect(el.style.getPropertyValue("--dil-typewriter-steps")).toBe("16");
  });

  it("allows consumer style overrides without losing step metadata", () => {
    render(<Typewriter text="Hello" style={{ width: "120px" }} />);
    const el = screen.getByText("Hello");
    expect(el.style.width).toBe("120px");
    expect(el.style.getPropertyValue("--dil-typewriter-steps")).toBe("5");
  });
});
