import { forwardRef, useState } from "react";

import type { DatePickerProps } from "./DatePicker.types";
import { cn } from "../../../lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "../../overlay/Popover";
import { CalendarPanel } from "../picker-panels";

export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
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

    const classes = cn(
      "h-10",
      "w-full",
      "rounded-[var(--dil-radius-md)]",
      "border",
      "border-[var(--dil-color-border)]",
      "bg-[var(--dil-color-surface)]",
      "px-3",
      "text-(length:--dil-font-md)",
      "text-[var(--dil-color-text)]",
      "focus:border-[var(--dil-color-primary)]",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dil-color-text)]",
      "dil-date-input",
      className,
    );

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div className="relative">
            <input
              ref={ref}
              type="date"
              className={classes}
              inputMode={allowTextInput ? props.inputMode : "none"}
              onPointerDown={(event) => {
                if (!allowTextInput) event.preventDefault();
              }}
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
          </div>
        </PopoverTrigger>
        <PopoverContent className="p-3" side="bottom" align="start">
          <CalendarPanel
            value={currentValue}
            onChange={(nextDate) => {
              if (value === undefined) {
                setSelectedValue(nextDate);
              }
              const event = {
                target: { value: nextDate },
              } as React.ChangeEvent<HTMLInputElement>;
              onChange?.(event);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    );
  },
);

DatePicker.displayName = "DatePicker";
