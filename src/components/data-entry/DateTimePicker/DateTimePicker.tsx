import { forwardRef, useState } from "react";

import type { DateTimePickerProps } from "./DateTimePicker.types";
import { cn } from "../../../lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "../../overlay/Popover";
import { CalendarPanel, TimePanel } from "../picker-panels";
import { formatTodayLocalDateKey } from "../picker-utils";

export const DateTimePicker = forwardRef<HTMLInputElement, DateTimePickerProps>(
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
    const [datePart = "", timePart = ""] = currentValue.split("T");

    const emitValue = (nextValue: string) => {
      if (value === undefined) {
        setSelectedValue(nextValue);
      }
      onChange?.({
        target: { value: nextValue },
      } as React.ChangeEvent<HTMLInputElement>);
    };

    const input = (
      <input
        ref={ref}
        type="datetime-local"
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
        <PopoverContent className="space-y-4 p-3" side="bottom" align="start">
          <CalendarPanel
            value={datePart}
            onChange={(date) => {
              const safeTime = timePart || "00:00";
              emitValue(`${date}T${safeTime}`);
            }}
          />
          <TimePanel
            value={timePart || "00:00"}
            onChange={(time) => {
              const safeDate = datePart || formatTodayLocalDateKey();
              emitValue(`${safeDate}T${time}`);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    );
  },
);

DateTimePicker.displayName = "DateTimePicker";
