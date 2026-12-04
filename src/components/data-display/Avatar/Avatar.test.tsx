import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ThemeProvider } from "../../../theme";
import { Avatar } from "./Avatar";

describe("Avatar", () => {
  it("applies Tailwind v4 length-typed font-size token classes across sizes", () => {
    const { container } = render(
      <ThemeProvider theme="minimal" mode="light">
        <Avatar size="lg" fallback="DU" data-testid="avatar-lg" />
      </ThemeProvider>,
    );

    const avatar = screen.getByTestId("avatar-lg");
    expect(avatar).toHaveTextContent("DU");
    expect(avatar.className).toContain("text-(length:--dil-font-lg)");
    expect(avatar.className).not.toContain("text-[var(--dil-font-lg)]");
    expect(container.querySelector("img")).toBeNull();
  });

  it("renders image when src is provided", () => {
    render(
      <ThemeProvider theme="nordic" mode="dark">
        <Avatar src="/avatar.png" alt="Jane Doe" fallback="JD" />
      </ThemeProvider>,
    );

    expect(screen.getByRole("img", { name: "Jane Doe" })).toHaveAttribute(
      "src",
      "/avatar.png",
    );
  });
});
