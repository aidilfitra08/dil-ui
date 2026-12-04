import { describe, expect, it } from "vitest";

import {
  DEFAULT_ALLOWED_PROTOCOLS,
  extractRichTextLinks,
  parseRichTextBlocks,
  parseRichTextInline,
  sanitizeSafeUrl,
  stripRichTextSyntax,
  validateRichText,
} from "./richText";

describe("richText utilities", () => {
  it("sanitizes URLs against allowlisted protocols and blocks injection schemes", () => {
    expect(DEFAULT_ALLOWED_PROTOCOLS).toEqual(["http:", "https:", "mailto:"]);
    expect(sanitizeSafeUrl("https://example.com/docs?q=1")).toBe(
      "https://example.com/docs?q=1",
    );
    expect(sanitizeSafeUrl("http://localhost:3000")).toBe("http://localhost:3000/");
    expect(sanitizeSafeUrl("mailto:team@example.com")).toBe("mailto:team@example.com");

    expect(sanitizeSafeUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeSafeUrl("JAVASCRIPT:alert(1)")).toBeNull();
    expect(sanitizeSafeUrl("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(sanitizeSafeUrl("vbscript:msgbox(1)")).toBeNull();
    expect(sanitizeSafeUrl("//evil.example/payload")).toBeNull();
    expect(sanitizeSafeUrl("https://example.com/\u0000bad")).toBeNull();
    expect(sanitizeSafeUrl("")).toBeNull();
    expect(sanitizeSafeUrl(null)).toBeNull();

    // Custom allowlist
    expect(sanitizeSafeUrl("https://example.com", ["https:"])).toBe("https://example.com/");
    expect(sanitizeSafeUrl("http://example.com", ["https:"])).toBeNull();
  });

  it("parses inline bold, italic, code, and safe links while keeping raw HTML literal", () => {
    const nodes = parseRichTextInline(
      "Ship **fast**, *clean* `React 19` UI with [docs](https://example.com) and <script>alert(1)</script>.",
    );

    expect(nodes).toEqual([
      { type: "text", value: "Ship " },
      { type: "bold", value: "fast" },
      { type: "text", value: ", " },
      { type: "italic", value: "clean" },
      { type: "text", value: " " },
      { type: "code", value: "React 19" },
      { type: "text", value: " UI with " },
      { type: "link", label: "docs", href: "https://example.com/" },
      { type: "text", value: " and <script>alert(1)</script>." },
    ]);
  });

  it("downgrades unsafe links to plain text and avoids breaking math expressions", () => {
    expect(parseRichTextInline("Click [here](javascript:alert(1)) now")).toEqual([
      { type: "text", value: "Click here now" },
    ]);
    expect(parseRichTextInline("2 * 3 * 4 = 24")).toEqual([
      { type: "text", value: "2 * 3 * 4 = 24" },
    ]);
  });

  it("parses paragraphs, bullet lists, and ordered lists with CRLF normalization", () => {
    const blocks = parseRichTextBlocks(
      "Line one\r\nLine two\r\n\r\n- **First** bullet\r\n* Second bullet\r\n\r\n1. Step `one`\r\n2. Step two",
    );

    expect(blocks).toEqual([
      { type: "paragraph", inlines: [{ type: "text", value: "Line one Line two" }] },
      {
        type: "bullet-list",
        items: [
          [
            { type: "bold", value: "First" },
            { type: "text", value: " bullet" },
          ],
          [{ type: "text", value: "Second bullet" }],
        ],
      },
      {
        type: "ordered-list",
        items: [
          [
            { type: "text", value: "Step " },
            { type: "code", value: "one" },
          ],
          [{ type: "text", value: "Step two" }],
        ],
      },
    ]);
  });

  it("extracts links while ignoring links inside inline code spans", () => {
    const links = extractRichTextLinks(
      "Ignore `[code](javascript:alert(1))` but check [safe](https://example.com) and [bad](javascript:void(0)).",
    );

    expect(links).toEqual([
      { label: "safe", rawUrl: "https://example.com", safeUrl: "https://example.com/" },
      { label: "bad", rawUrl: "javascript:void(0)", safeUrl: null },
    ]);
  });

  it("validates string type, control chars, maxLength, and unsafe protocols", () => {
    expect(validateRichText("Hello **world**")).toEqual({
      ok: true,
      value: "Hello **world**",
    });

    expect(validateRichText(123, { fieldName: "bio" })).toMatchObject({
      ok: false,
    });
    expect(validateRichText("abc\u0000def", { fieldName: "bio" })).toMatchObject({
      ok: false,
    });
    expect(validateRichText("123456", { fieldName: "bio", maxLength: 5 })).toMatchObject({
      ok: false,
    });
    expect(
      validateRichText("Visit [now](javascript:alert(1))", { fieldName: "notes" }),
    ).toMatchObject({
      ok: false,
    });
  });

  it("strips formatting markers cleanly into plain text", () => {
    expect(
      stripRichTextSyntax(
        "- Build **accessible** *React* `UI` via [dil-ui](https://example.com)\n1. Ship safely",
      ),
    ).toBe("Build accessible React UI via dil-ui Ship safely");
  });
});
