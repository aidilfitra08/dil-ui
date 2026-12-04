import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ThemeProvider } from "../../../theme";
import { RichText } from "./RichText";

describe("RichText", () => {
  it("returns null for empty or whitespace-only content", () => {
    const { container } = render(
      <ThemeProvider theme="editorial" mode="light">
        <RichText content={"   \n\t  "} />
      </ThemeProvider>,
    );

    expect(container.querySelector(".dil-ui-scope p, .dil-ui-scope span")).toBeNull();
  });

  it("renders formatted paragraphs, lists, inline code, and safe links", () => {
    const source = [
      "Build **accessible** *multi-theme* `React 19` apps with [docs](https://example.com) or [email](mailto:hi@example.com).",
      "",
      "- Scoped CSS",
      "- WCAG AA contrast",
      "",
      "1. Install package",
      "2. Wrap ThemeProvider",
    ].join("\n");

    const { container } = render(
      <ThemeProvider theme="editorial" mode="light">
        <RichText content={source} data-testid="rich-text" />
      </ThemeProvider>,
    );

    const root = screen.getByTestId("rich-text");
    expect(root).toHaveClass("dil-ui-scope");
    expect(container.querySelector("strong")).toHaveTextContent("accessible");
    expect(container.querySelector("em")).toHaveTextContent("multi-theme");
    expect(container.querySelector("code")).toHaveTextContent("React 19");

    const docsLink = screen.getByRole("link", { name: "docs" });
    expect(docsLink).toHaveAttribute("href", "https://example.com/");
    expect(docsLink).toHaveAttribute("target", "_blank");
    expect(docsLink).toHaveAttribute("rel", "noopener noreferrer");

    const emailLink = screen.getByRole("link", { name: "email" });
    expect(emailLink).toHaveAttribute("href", "mailto:hi@example.com");
    expect(emailLink).not.toHaveAttribute("target");

    expect(container.querySelectorAll("ul li")).toHaveLength(2);
    expect(container.querySelectorAll("ol li")).toHaveLength(2);
  });

  it("renders raw HTML and javascript: links safely without injecting DOM nodes", () => {
    const payload =
      'Test <script>window.__xss=1</script> <img src="x" onerror="alert(1)" /> [click](javascript:alert(1))';

    const { container } = render(
      <ThemeProvider theme="retroterminal" mode="dark">
        <RichText content={payload} />
      </ThemeProvider>,
    );

    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("a")).toBeNull();
    expect(container.textContent).toContain("<script>window.__xss=1</script>");
    expect(container.textContent).toContain("click");
  });

  it("supports inline mode and openLinksInNewTab=false", () => {
    const { container } = render(
      <ThemeProvider theme="neobrutalism" mode="light">
        <RichText
          content="Read [guide](https://example.com)"
          inline
          openLinksInNewTab={false}
          data-testid="inline-rich"
        />
      </ThemeProvider>,
    );

    const el = screen.getByTestId("inline-rich");
    expect(el.tagName).toBe("SPAN");
    expect(container.querySelector("p")).toBeNull();
    const link = screen.getByRole("link", { name: "guide" });
    expect(link).not.toHaveAttribute("target");
  });
});
