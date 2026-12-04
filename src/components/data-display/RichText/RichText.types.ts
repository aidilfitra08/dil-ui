import type { HTMLAttributes } from "react";

export interface RichTextProps
  extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Formatted text source supporting **bold**, *italic*, `code`, [label](url), and lists. */
  content: string;
  /** Render inline inside a <span> without block paragraphs or lists. Defaults to false. */
  inline?: boolean;
  /** Allowlisted URL protocols for links. Defaults to ["http:", "https:", "mailto:"]. */
  allowedProtocols?: readonly string[];
  /** Open non-mailto links in a new tab with rel="noopener noreferrer". Defaults to true. */
  openLinksInNewTab?: boolean;
}
