import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "../../../theme";
import { RichTextEditor } from "./RichTextEditor";

describe("RichTextEditor", () => {
  it("supports uncontrolled defaultValue, toolbar formatting, and Write/Preview toggle", () => {
    render(
      <ThemeProvider theme="editorial" mode="light">
        <RichTextEditor
          id="notes-editor"
          aria-label="Release notes"
          defaultValue="Hello"
        />
      </ThemeProvider>,
    );

    const toolbar = screen.getByRole("toolbar", { name: "Text formatting controls" });
    expect(toolbar).toBeInTheDocument();

    const textarea = screen.getByRole("textbox", { name: "Release notes" }) as HTMLTextAreaElement;
    textarea.setSelectionRange(0, 5);

    fireEvent.click(screen.getByRole("button", { name: "Bold" }));
    expect(textarea.value).toBe("**Hello**");

    // Switch to preview and confirm semantic <strong> renders
    fireEvent.click(screen.getByRole("button", { name: "Preview" }));
    expect(screen.queryByRole("textbox", { name: "Release notes" })).toBeNull();
    expect(screen.getByText("Hello").tagName).toBe("STRONG");
    expect(screen.getByRole("button", { name: "Bold" })).toBeDisabled();

    // Switch back to Write
    fireEvent.click(screen.getByRole("button", { name: "Write" }));
    expect(screen.getByRole("textbox", { name: "Release notes" })).toBeInTheDocument();
  });

  it("applies Ctrl+B / Ctrl+I / Ctrl+E / Ctrl+K keyboard shortcuts in controlled mode", () => {
    const handleChange = vi.fn();
    render(
      <ThemeProvider theme="neobrutalism" mode="light">
        <RichTextEditor
          aria-label="Summary"
          value="word"
          onChange={handleChange}
        />
      </ThemeProvider>,
    );

    const textarea = screen.getByRole("textbox", { name: "Summary" }) as HTMLTextAreaElement;
    textarea.setSelectionRange(0, 4);

    fireEvent.keyDown(textarea, { key: "b", ctrlKey: true });
    expect(handleChange).toHaveBeenLastCalledWith("**word**");

    fireEvent.keyDown(textarea, { key: "i", ctrlKey: true });
    expect(handleChange).toHaveBeenLastCalledWith("*word*");

    fireEvent.keyDown(textarea, { key: "e", ctrlKey: true });
    expect(handleChange).toHaveBeenLastCalledWith("`word`");

    fireEvent.keyDown(textarea, { key: "k", ctrlKey: true });
    expect(handleChange).toHaveBeenLastCalledWith("[word](https://example.com)");
  });

  it("alerts in real time on unsafe link protocols and marks textarea invalid", () => {
    render(
      <ThemeProvider theme="retroterminal" mode="dark">
        <RichTextEditor
          aria-label="Bio"
          defaultValue="Bad [link](javascript:alert(1))"
        />
      </ThemeProvider>,
    );

    const textarea = screen.getByRole("textbox", { name: "Bio" });
    expect(textarea).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent(/javascript:alert\(1\)/i);
  });

  it("hides list buttons when allowLists=false and displays maxLength count", () => {
    render(
      <ThemeProvider theme="glassmorphism" mode="light">
        <RichTextEditor
          aria-label="Short caption"
          defaultValue="Hello world"
          allowLists={false}
          maxLength={10}
        />
      </ThemeProvider>,
    );

    expect(screen.queryByRole("button", { name: "Bullet list" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Numbered list" })).toBeNull();
    expect(screen.getByText("11 / 10")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Short caption" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });
});
