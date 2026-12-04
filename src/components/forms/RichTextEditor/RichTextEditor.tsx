import { useMemo, useRef, useState, type KeyboardEvent } from "react";

import {
  DEFAULT_ALLOWED_PROTOCOLS,
  extractRichTextLinks,
} from "../../../lib/richText";
import { cn } from "../../../lib/utils";
import { Button } from "../../actions/Button";
import { RichText } from "../../data-display/RichText";
import { Alert } from "../../feedback/Alert";
import { TextArea } from "../TextArea";
import type { RichTextEditorProps } from "./RichTextEditor.types";

function ToolbarIcon({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function RichTextEditor({
  id,
  value: controlledValue,
  defaultValue = "",
  onChange,
  rows = 4,
  placeholder,
  allowLists = true,
  inlinePreview = false,
  maxLength,
  allowedProtocols = DEFAULT_ALLOWED_PROTOCOLS,
  disabled = false,
  readOnly = false,
  helperText,
  emptyPreviewText = "Nothing to preview yet.",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  toolbarLabel = "Text formatting controls",
  className,
}: RichTextEditorProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const [mode, setMode] = useState<"write" | "preview">("write");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : uncontrolledValue;
  const actionsDisabled = mode === "preview" || disabled || readOnly;

  const updateValue = (nextValue: string) => {
    if (!isControlled) {
      setUncontrolledValue(nextValue);
    }
    onChange?.(nextValue);
  };

  const unsafeLinks = useMemo(
    () =>
      extractRichTextLinks(currentValue, allowedProtocols).filter(
        (link) => !link.safeUrl,
      ),
    [currentValue, allowedProtocols],
  );

  const exceedsMaxLength =
    typeof maxLength === "number" && currentValue.length > maxLength;
  const isInvalid = unsafeLinks.length > 0 || exceedsMaxLength;

  const applyWrap = (prefix: string, suffix: string, fallbackText: string) => {
    if (actionsDisabled) return;
    const el = textareaRef.current;
    const start = el?.selectionStart ?? currentValue.length;
    const end = el?.selectionEnd ?? currentValue.length;
    const selected = currentValue.slice(start, end);
    const inner = selected || fallbackText;
    const nextValue =
      currentValue.slice(0, start) +
      prefix +
      inner +
      suffix +
      currentValue.slice(end);
    updateValue(nextValue);

    const nextSelectionStart = start + prefix.length;
    const nextSelectionEnd = nextSelectionStart + inner.length;
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(nextSelectionStart, nextSelectionEnd);
    });
  };

  const applyLinePrefix = (prefix: string, fallbackText: string) => {
    if (actionsDisabled) return;
    const el = textareaRef.current;
    const start = el?.selectionStart ?? currentValue.length;
    const end = el?.selectionEnd ?? currentValue.length;
    const selected = currentValue.slice(start, end);

    if (selected) {
      const transformed = selected
        .split("\n")
        .map((line, index) =>
          prefix === "1. " ? `${index + 1}. ${line}` : `${prefix}${line}`,
        )
        .join("\n");
      const nextValue =
        currentValue.slice(0, start) + transformed + currentValue.slice(end);
      updateValue(nextValue);
      requestAnimationFrame(() => {
        el?.focus();
        el?.setSelectionRange(start, start + transformed.length);
      });
      return;
    }

    const needsLeadingNewline = start > 0 && currentValue[start - 1] !== "\n";
    const insertion = `${needsLeadingNewline ? "\n" : ""}${prefix}${fallbackText}`;
    const nextValue =
      currentValue.slice(0, start) + insertion + currentValue.slice(end);
    updateValue(nextValue);

    const innerStart = start + (needsLeadingNewline ? 1 : 0) + prefix.length;
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(innerStart, innerStart + fallbackText.length);
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (actionsDisabled || !(event.ctrlKey || event.metaKey) || event.altKey) {
      return;
    }
    const key = event.key.toLowerCase();
    if (key === "b") {
      event.preventDefault();
      applyWrap("**", "**", "bold text");
    } else if (key === "i") {
      event.preventDefault();
      applyWrap("*", "*", "italic text");
    } else if (key === "e") {
      event.preventDefault();
      applyWrap("`", "`", "code");
    } else if (key === "k") {
      event.preventDefault();
      applyWrap("[", "](https://example.com)", "link label");
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--dil-radius-sm)] border border-[var(--dil-color-border)] bg-[var(--dil-color-surface-subtle)] p-2">
        <div
          className="flex flex-wrap items-center gap-1"
          role="toolbar"
          aria-label={toolbarLabel}
        >
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={actionsDisabled}
            onClick={() => applyWrap("**", "**", "bold text")}
            aria-label="Bold"
            title="Bold (Ctrl/Cmd+B)"
          >
            <span className="font-bold leading-none" aria-hidden="true">
              B
            </span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={actionsDisabled}
            onClick={() => applyWrap("*", "*", "italic text")}
            aria-label="Italic"
            title="Italic (Ctrl/Cmd+I)"
          >
            <span className="italic font-semibold leading-none" aria-hidden="true">
              I
            </span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={actionsDisabled}
            onClick={() => applyWrap("`", "`", "code")}
            aria-label="Inline code"
            title="Inline code (Ctrl/Cmd+E)"
          >
            <ToolbarIcon>
              <path d="M5.5 4.5 2 8l3.5 3.5" />
              <path d="M10.5 4.5 14 8l-3.5 3.5" />
            </ToolbarIcon>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={actionsDisabled}
            onClick={() =>
              applyWrap("[", "](https://example.com)", "link label")
            }
            aria-label="Insert link"
            title="Link (Ctrl/Cmd+K)"
          >
            <ToolbarIcon>
              <path d="M6.5 9.5 9.5 6.5" />
              <path d="M8.5 11.5 7 13a2.83 2.83 0 0 1-4-4l1.5-1.5" />
              <path d="M7.5 4.5 9 3a2.83 2.83 0 0 1 4 4L11.5 8.5" />
            </ToolbarIcon>
          </Button>
          {allowLists ? (
            <>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled={actionsDisabled}
                onClick={() => applyLinePrefix("- ", "List item")}
                aria-label="Bullet list"
                title="Bullet list (- item)"
              >
                <ToolbarIcon>
                  <circle cx="3" cy="4.5" r="0.8" fill="currentColor" stroke="none" />
                  <circle cx="3" cy="8" r="0.8" fill="currentColor" stroke="none" />
                  <circle cx="3" cy="11.5" r="0.8" fill="currentColor" stroke="none" />
                  <path d="M6 4.5h7.5M6 8h7.5M6 11.5h7.5" />
                </ToolbarIcon>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled={actionsDisabled}
                onClick={() => applyLinePrefix("1. ", "Step item")}
                aria-label="Numbered list"
                title="Numbered list (1. item)"
              >
                <ToolbarIcon>
                  <path d="M2.5 4.5h1.5M3.25 3v3" />
                  <path d="M2.5 11.5h2M2.5 8h2" />
                  <path d="M6.5 4.5h7M6.5 8h7M6.5 11.5h7" />
                </ToolbarIcon>
              </Button>
            </>
          ) : null}
        </div>

        <div className="flex items-center gap-1" role="group" aria-label="Editor view">
          <Button
            type="button"
            variant={mode === "write" ? "primary" : "ghost"}
            size="xs"
            onClick={() => setMode("write")}
            aria-pressed={mode === "write"}
          >
            Write
          </Button>
          <Button
            type="button"
            variant={mode === "preview" ? "primary" : "ghost"}
            size="xs"
            onClick={() => setMode("preview")}
            aria-pressed={mode === "preview"}
          >
            Preview
          </Button>
        </div>
      </div>

      {mode === "write" ? (
        <TextArea
          ref={textareaRef}
          id={id}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          value={currentValue}
          onChange={(event) => updateValue(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={rows}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={isInvalid ? "true" : undefined}
          className={cn(
            "border-2 text-(length:--dil-font-sm)",
            isInvalid
              ? "border-[var(--dil-color-danger)]"
              : "border-[var(--dil-color-border)]",
          )}
        />
      ) : (
        <div
          className="min-h-24 rounded-[var(--dil-radius-md)] border-2 border-[var(--dil-color-border)] bg-[var(--dil-color-surface)] p-3 text-(length:--dil-font-sm) text-[var(--dil-color-text)]"
          aria-label="Formatted preview"
        >
          {currentValue.trim() ? (
            <RichText
              content={currentValue}
              inline={inlinePreview}
              allowedProtocols={allowedProtocols}
            />
          ) : (
            <span className="text-(length:--dil-font-xs) text-[var(--dil-color-muted-text)]">
              {emptyPreviewText}
            </span>
          )}
        </div>
      )}

      {unsafeLinks.length > 0 ? (
        <Alert variant="danger" className="py-2 text-(length:--dil-font-xs)">
          Blocked unsafe link URL ({unsafeLinks[0].rawUrl}). Only{" "}
          {allowedProtocols.join(", ")} protocols are allowed.
        </Alert>
      ) : exceedsMaxLength ? (
        <Alert variant="danger" className="py-2 text-(length:--dil-font-xs)">
          Text exceeds the maximum length of {maxLength} characters.
        </Alert>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 text-(length:--dil-font-xs) text-[var(--dil-color-muted-text)]">
        <div>
          {helperText ?? (
            <span>
              Supports <strong>**bold**</strong>, <em>*italic*</em>,{" "}
              <code className="font-[var(--dil-font-mono,monospace)]">`code`</code>,{" "}
              <code className="font-[var(--dil-font-mono,monospace)]">
                [link](https://...)
              </code>
              {allowLists ? ", and lists (- item / 1. item)" : ""}. Raw HTML
              renders as plain text.
            </span>
          )}
        </div>
        {typeof maxLength === "number" ? (
          <span
            className={cn(
              "font-[var(--dil-font-mono,monospace)] tabular-nums",
              exceedsMaxLength && "font-semibold text-[var(--dil-color-danger-text)]",
            )}
          >
            {currentValue.length} / {maxLength}
          </span>
        ) : null}
      </div>
    </div>
  );
}
