export type RichTextInline =
  | { type: "text"; value: string }
  | { type: "bold"; value: string }
  | { type: "italic"; value: string }
  | { type: "code"; value: string }
  | { type: "link"; label: string; href: string };

export type RichTextBlock =
  | { type: "paragraph"; inlines: RichTextInline[] }
  | { type: "bullet-list"; items: RichTextInline[][] }
  | { type: "ordered-list"; items: RichTextInline[][] };

export interface ExtractedRichTextLink {
  label: string;
  rawUrl: string;
  safeUrl: string | null;
}

export interface RichTextValidationOptions {
  fieldName?: string;
  maxLength?: number;
  allowedProtocols?: readonly string[];
}

export type RichTextValidationResult =
  | { ok: true; value: string }
  | { ok: false; error: string };

export const DEFAULT_ALLOWED_PROTOCOLS: readonly string[] = [
  "http:",
  "https:",
  "mailto:",
];

// Disallow ASCII control characters (except \t, \n, \r) in rich-text values.
// eslint-disable-next-line no-control-regex
const DISALLOWED_CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;
// eslint-disable-next-line no-control-regex
const ANY_CONTROL_CHARS = /[\u0000-\u001F\u007F]/;

export function sanitizeSafeUrl(
  rawUrl: unknown,
  allowedProtocols: readonly string[] = DEFAULT_ALLOWED_PROTOCOLS,
): string | null {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith("//") || ANY_CONTROL_CHARS.test(trimmed)) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    const normalizedAllowed = new Set(
      allowedProtocols.map((protocol) => protocol.toLowerCase()),
    );
    if (!normalizedAllowed.has(parsed.protocol.toLowerCase())) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

function pushText(nodes: RichTextInline[], value: string) {
  if (!value) return;
  const last = nodes[nodes.length - 1];
  if (last && last.type === "text") {
    last.value += value;
  } else {
    nodes.push({ type: "text", value });
  }
}

function findMatchingParen(input: string, openIndex: number): number {
  let depth = 0;
  for (let idx = openIndex; idx < input.length; idx++) {
    const ch = input[idx];
    if (ch === "\n" || ch === "\r") return -1;
    if (ch === "(") {
      depth += 1;
    } else if (ch === ")") {
      depth -= 1;
      if (depth === 0) return idx;
    }
  }
  return -1;
}

export function parseRichTextInline(
  input: string,
  allowedProtocols: readonly string[] = DEFAULT_ALLOWED_PROTOCOLS,
): RichTextInline[] {
  const nodes: RichTextInline[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    // Inline code: `code`
    if (ch === "`") {
      const end = input.indexOf("`", i + 1);
      if (end > i + 1) {
        nodes.push({ type: "code", value: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    // Bold: **text**
    if (ch === "*" && input[i + 1] === "*") {
      const end = input.indexOf("**", i + 2);
      if (end > i + 2) {
        const inner = input.slice(i + 2, end);
        if (inner.trim().length > 0) {
          nodes.push({ type: "bold", value: inner });
          i = end + 2;
          continue;
        }
      }
    }

    // Italic: *text* (avoid matching standalone "a * b")
    if (ch === "*" && input[i + 1] !== "*" && input[i + 1] !== " ") {
      let end = input.indexOf("*", i + 1);
      while (end !== -1 && input[end + 1] === "*") {
        end = input.indexOf("*", end + 2);
      }
      if (end > i + 1 && input[end - 1] !== " ") {
        const inner = input.slice(i + 1, end);
        if (inner.trim().length > 0) {
          nodes.push({ type: "italic", value: inner });
          i = end + 1;
          continue;
        }
      }
    }

    // Link: [label](url)
    if (ch === "[") {
      const closeBracket = input.indexOf("]", i + 1);
      if (closeBracket > i + 1 && input[closeBracket + 1] === "(") {
        const closeParen = findMatchingParen(input, closeBracket + 1);
        if (closeParen > closeBracket + 2) {
          const label = input.slice(i + 1, closeBracket);
          const rawUrl = input.slice(closeBracket + 2, closeParen);
          const safeUrl = sanitizeSafeUrl(rawUrl, allowedProtocols);
          if (safeUrl) {
            nodes.push({ type: "link", label, href: safeUrl });
          } else {
            pushText(nodes, label);
          }
          i = closeParen + 1;
          continue;
        }
      }
    }

    pushText(nodes, ch);
    i += 1;
  }

  return nodes;
}

export function extractRichTextLinks(
  input: string,
  allowedProtocols: readonly string[] = DEFAULT_ALLOWED_PROTOCOLS,
): ExtractedRichTextLink[] {
  const links: ExtractedRichTextLink[] = [];
  let i = 0;

  while (i < input.length) {
    // Skip inline code spans so code examples don't trigger link validation.
    if (input[i] === "`") {
      const end = input.indexOf("`", i + 1);
      if (end > i + 1) {
        i = end + 1;
        continue;
      }
    }

    if (input[i] === "[") {
      const closeBracket = input.indexOf("]", i + 1);
      if (closeBracket > i + 1 && input[closeBracket + 1] === "(") {
        const closeParen = findMatchingParen(input, closeBracket + 1);
        if (closeParen > closeBracket + 2) {
          const label = input.slice(i + 1, closeBracket);
          const rawUrl = input.slice(closeBracket + 2, closeParen);
          links.push({
            label,
            rawUrl,
            safeUrl: sanitizeSafeUrl(rawUrl, allowedProtocols),
          });
          i = closeParen + 1;
          continue;
        }
      }
    }

    i += 1;
  }

  return links;
}

const BULLET_LINE = /^\s*[-*]\s+(.+)$/;
const ORDERED_LINE = /^\s*\d+\.\s+(.+)$/;

export function parseRichTextBlocks(
  source: string,
  allowedProtocols: readonly string[] = DEFAULT_ALLOWED_PROTOCOLS,
): RichTextBlock[] {
  const normalized = source.replace(/\r\n?/g, "\n");
  const lines = normalized.split("\n");
  const blocks: RichTextBlock[] = [];

  let paragraphLines: string[] = [];
  let bulletItems: RichTextInline[][] = [];
  let orderedItems: RichTextInline[][] = [];

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return;
    blocks.push({
      type: "paragraph",
      inlines: parseRichTextInline(paragraphLines.join(" "), allowedProtocols),
    });
    paragraphLines = [];
  };

  const flushBullets = () => {
    if (bulletItems.length === 0) return;
    blocks.push({ type: "bullet-list", items: bulletItems });
    bulletItems = [];
  };

  const flushOrdered = () => {
    if (orderedItems.length === 0) return;
    blocks.push({ type: "ordered-list", items: orderedItems });
    orderedItems = [];
  };

  for (const line of lines) {
    if (line.trim() === "") {
      flushParagraph();
      flushBullets();
      flushOrdered();
      continue;
    }

    const bulletMatch = line.match(BULLET_LINE);
    if (bulletMatch) {
      flushParagraph();
      flushOrdered();
      bulletItems.push(
        parseRichTextInline(bulletMatch[1].trim(), allowedProtocols),
      );
      continue;
    }

    const orderedMatch = line.match(ORDERED_LINE);
    if (orderedMatch) {
      flushParagraph();
      flushBullets();
      orderedItems.push(
        parseRichTextInline(orderedMatch[1].trim(), allowedProtocols),
      );
      continue;
    }

    flushBullets();
    flushOrdered();
    paragraphLines.push(line.trim());
  }

  flushParagraph();
  flushBullets();
  flushOrdered();

  return blocks;
}

export function validateRichText(
  value: unknown,
  options: RichTextValidationOptions = {},
): RichTextValidationResult {
  const fieldName = options.fieldName ?? "text";
  const maxLength = options.maxLength ?? 4000;
  const allowedProtocols =
    options.allowedProtocols ?? DEFAULT_ALLOWED_PROTOCOLS;

  if (typeof value !== "string") {
    return {
      ok: false,
      error: `Invalid ${fieldName}: expected a string.`,
    };
  }

  if (DISALLOWED_CONTROL_CHARS.test(value)) {
    return {
      ok: false,
      error: `Invalid ${fieldName}: contains disallowed control characters.`,
    };
  }

  const normalized = value.replace(/\r\n?/g, "\n");
  if (normalized.length > maxLength) {
    return {
      ok: false,
      error: `Invalid ${fieldName}: exceeds maximum length of ${maxLength} characters.`,
    };
  }

  const links = extractRichTextLinks(normalized, allowedProtocols);
  for (const link of links) {
    if (!link.safeUrl) {
      const protocolsLabel = allowedProtocols.join(", ");
      return {
        ok: false,
        error: `Invalid ${fieldName}: unsafe URL "${link.rawUrl}". Only ${protocolsLabel} protocols are allowed.`,
      };
    }
  }

  return { ok: true, value: normalized };
}

function inlinesToPlainText(inlines: readonly RichTextInline[]): string {
  return inlines
    .map((node) => (node.type === "link" ? node.label : node.value))
    .join("");
}

export function stripRichTextSyntax(input: string): string {
  const blocks = parseRichTextBlocks(input);
  const parts: string[] = [];

  for (const block of blocks) {
    if (block.type === "paragraph") {
      parts.push(inlinesToPlainText(block.inlines));
    } else {
      for (const item of block.items) {
        parts.push(inlinesToPlainText(item));
      }
    }
  }

  return parts.join(" ").replace(/\s+/g, " ").trim();
}
