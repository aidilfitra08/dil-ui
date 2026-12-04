import type { ReactNode } from "react";

export interface RichTextEditorProps {
  /** Optional id forwarded to the underlying <textarea>. */
  id?: string;
  /** Controlled formatted-text value. */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  /** Fired whenever the formatted text changes via typing, toolbar, or shortcut. */
  onChange?: (value: string) => void;
  /** Number of visible text rows in write mode (defaults to 4). */
  rows?: number;
  /** Placeholder text displayed when empty. */
  placeholder?: string;
  /** Show bullet and numbered list toolbar actions (defaults to true). */
  allowLists?: boolean;
  /** Render the Preview pane inline via RichText inline={true} (defaults to false). */
  inlinePreview?: boolean;
  /** Optional character limit displayed as a live counter and enforced in aria-invalid. */
  maxLength?: number;
  /** Allowlisted URL protocols for link validation and preview. */
  allowedProtocols?: readonly string[];
  /** Disable editing and toolbar actions. */
  disabled?: boolean;
  /** Make textarea read-only and disable toolbar actions. */
  readOnly?: boolean;
  /** Optional helper text shown below the editor when no validation alert is active. */
  helperText?: ReactNode;
  /** Message displayed in Preview mode when the value is empty. */
  emptyPreviewText?: string;
  /** Accessible label for the textarea when not paired with an external <Label>. */
  "aria-label"?: string;
  /** Accessible labelledby id for the textarea. */
  "aria-labelledby"?: string;
  /** Accessible label for the formatting toolbar. */
  toolbarLabel?: string;
  /** Optional className applied to the outer container. */
  className?: string;
}
