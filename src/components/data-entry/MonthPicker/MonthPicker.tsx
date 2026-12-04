import { forwardRef, useState } from "react";

import type { MonthPickerProps } from "./MonthPicker.types";
import { cn } from "../../../lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "../../overlay/Popover";
import { MonthPanel } from "../picker-panels";

export const MonthPicker = forwardRef<HTMLInputElement, MonthPickerProps>(
  (
    {
      allowTextInput = true,
      className,
      value,
      defaultValue,
      onChange,
      onClick,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const [open, setOpen] = useState(false);
    const [selectedValue, setSelectedValue] = useState(() =>
      String(value ?? defaultValue ?? ""),
    );
    const currentValue = value !== undefined ? String(value) : selectedValue;

    const input = (
      <input
        ref={ref}
        type="month"
        inputMode={allowTextInput ? props.inputMode : "none"}
        onPointerDown={(event) => {
          if (!allowTextInput) event.preventDefault();
        }}
        className={cn(
          "h-10",
          "w-full",
          "rounded-(--dil-radius-md)",
          "border",
          "border-(--dil-color-border)",
          "bg-(--dil-color-surface)",
          "px-3",
          "text-(length:--dil-font-md)",
          "text-(--dil-color-text)",
          "focus:border-(--dil-color-primary)",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--dil-color-text)",
          "dil-date-input",
          className,
        )}
        value={currentValue}
        onClick={onClick}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!allowTextInput) event.preventDefault();
        }}
        {...props}
        onChange={(event) => {
          if (value === undefined) {
            setSelectedValue(event.target.value);
          }
          onChange?.(event);
        }}
      />
    );
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>{input}</PopoverTrigger>
        <PopoverContent className="p-3" side="bottom" align="start">
          <MonthPanel
            value={currentValue}
            onChange={(nextMonth) => {
              if (value === undefined) {
                setSelectedValue(nextMonth);
              }
              onChange?.({
                target: { value: nextMonth },
              } as React.ChangeEvent<HTMLInputElement>);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    );
  },
);

MonthPicker.displayName = "MonthPicker";
