import { forwardRef, useState } from "react";

import type {
  TimeRangePickerProps,
  TimeRangeValue,
} from "./TimeRangePicker.types";
import { cn } from "../../../lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "../../overlay/Popover";
import { TimePanel } from "../picker-panels";

export const TimeRangePicker = forwardRef<HTMLDivElement, TimeRangePickerProps>(
  (
    {
      className,
      defaultValue,
      onChange,
      placeholder = "Select time range",
      value,
      ...props
    },
    ref,
  ) => {
    const [open, setOpen] = useState(false);
    const [internalValue, setInternalValue] = useState<TimeRangeValue>(
      defaultValue ?? {},
    );
    const selectedValue = value ?? internalValue;
    const displayValue = selectedValue.start
      ? `${selectedValue.start} - ${selectedValue.end ?? ""}`
      : "";
    const updateValue = (nextValue: TimeRangeValue) => {
      if (value === undefined) setInternalValue(nextValue);
      onChange?.(nextValue);
    };

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <div
          ref={ref}
          className={cn("relative", "w-full", className)}
          {...props}
        >
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-expanded={open}
              className={cn(
                "flex h-10 w-full cursor-pointer items-center rounded-(--dil-radius-md) border border-(--dil-color-border) bg-(--dil-color-surface) px-3 text-left text-(length:--dil-font-md) text-(--dil-color-text) focus:border-(--dil-color-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--dil-color-text)",
                !displayValue &&
                  "text-[color:var(--dil-color-muted-text,var(--dil-color-muted))]",
              )}
            >
              {displayValue || placeholder}
            </button>
          </PopoverTrigger>
          <PopoverContent
            className="w-72 space-y-3 p-3 text-(--dil-color-text)"
            side="bottom"
            align="start"
          >
            <p className="text-sm font-medium">Start time</p>
            <TimePanel
              value={selectedValue.start}
              onChange={(start) => updateValue({ ...selectedValue, start })}
            />
            <p className="text-sm font-medium">End time</p>
            <TimePanel
              value={selectedValue.end}
              onChange={(end) => updateValue({ ...selectedValue, end })}
            />
            <button
              type="button"
              className="w-full cursor-pointer rounded-(--dil-radius-sm) border border-(--dil-color-border) bg-(--dil-color-primary) px-3 py-2 text-sm font-semibold text-(--dil-color-primary-foreground) transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--dil-color-text)"
              onClick={() => setOpen(false)}
            >
              Done
            </button>
          </PopoverContent>
        </div>
      </Popover>
    );
  },
);

TimeRangePicker.displayName = "TimeRangePicker";
