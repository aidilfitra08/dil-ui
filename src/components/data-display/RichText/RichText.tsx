import { Fragment } from "react";

import {
  DEFAULT_ALLOWED_PROTOCOLS,
  parseRichTextBlocks,
  parseRichTextInline,
  type RichTextInline,
} from "../../../lib/richText";
import { cn } from "../../../lib/utils";
import type { RichTextProps } from "./RichText.types";

function renderInlines(
  nodes: readonly RichTextInline[],
  keyPrefix: string,
  openLinksInNewTab: boolean,
) {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    switch (node.type) {
      case "text":
        return <Fragment key={key}>{node.value}</Fragment>;
      case "bold":
        return (
          <strong
            key={key}
            className="font-semibold text-[var(--dil-color-text)]"
          >
            {node.value}
          </strong>
        );
      case "italic":
        return (
          <em key={key} className="italic">
            {node.value}
          </em>
        );
      case "code":
        return (
          <code
            key={key}
            className="rounded-[var(--dil-radius-xs)] border border-[var(--dil-color-border)] bg-[var(--dil-color-surface-subtle)] px-1.5 py-0.5 font-[var(--dil-font-mono,monospace)] text-[0.875em] text-[var(--dil-color-primary-text)] break-words"
          >
            {node.value}
          </code>
        );
      case "link": {
        const isMailto = node.href.startsWith("mailto:");
        const newTab = openLinksInNewTab && !isMailto;
        return (
          <a
            key={key}
            href={node.href}
            target={newTab ? "_blank" : undefined}
            rel={newTab ? "noopener noreferrer" : undefined}
            className="rounded-[var(--dil-radius-xs)] text-[var(--dil-color-info-text)] underline decoration-1 underline-offset-2 transition-colors hover:text-[var(--dil-color-primary-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dil-color-primary-text)] break-words"
          >
            {node.label}
          </a>
        );
      }
    }
  });
}

export function RichText({
  content,
  inline = false,
  allowedProtocols = DEFAULT_ALLOWED_PROTOCOLS,
  openLinksInNewTab = true,
  className,
  ...props
}: RichTextProps) {
  if (!content.trim()) {
    return null;
  }

  if (inline) {
    const nodes = parseRichTextInline(content, allowedProtocols);
    return (
      <span
        className={cn("text-[var(--dil-color-text)]", className)}
        {...props}
      >
        {renderInlines(nodes, "inline", openLinksInNewTab)}
      </span>
    );
  }

  const blocks = parseRichTextBlocks(content, allowedProtocols);
  if (blocks.length === 0) {
    return null;
  }

  return (
    <div
      className={cn("space-y-2.5 text-[var(--dil-color-text)]", className)}
      {...props}
    >
      {blocks.map((block, blockIndex) => {
        const key = `block-${blockIndex}`;
        if (block.type === "paragraph") {
          return (
            <p key={key} className="leading-relaxed">
              {renderInlines(block.inlines, key, openLinksInNewTab)}
            </p>
          );
        }
        if (block.type === "bullet-list") {
          return (
            <ul
              key={key}
              className="list-disc space-y-1.5 pl-5 leading-relaxed"
            >
              {block.items.map((item, itemIndex) => (
                <li key={`${key}-li-${itemIndex}`}>
                  {renderInlines(item, `${key}-li-${itemIndex}`, openLinksInNewTab)}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <ol
            key={key}
            className="list-decimal space-y-1.5 pl-5 leading-relaxed"
          >
            {block.items.map((item, itemIndex) => (
              <li key={`${key}-oli-${itemIndex}`}>
                {renderInlines(item, `${key}-oli-${itemIndex}`, openLinksInNewTab)}
              </li>
            ))}
          </ol>
        );
      })}
    </div>
  );
}
