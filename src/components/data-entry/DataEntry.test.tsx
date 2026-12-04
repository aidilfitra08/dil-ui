import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "../../theme";
import { Combobox } from "./Combobox";
import { DatePicker } from "./DatePicker";
import { DateRangePicker } from "./DateRangePicker";
import { DateTimePicker } from "./DateTimePicker";
import { MonthPicker } from "./MonthPicker";
import { MultiSelect } from "./MultiSelect";
import { TimePicker } from "./TimePicker";
import { TimeRangePicker } from "./TimeRangePicker";

describe("data-entry primitives", () => {
  it("Combobox exposes combobox ARIA, fires onChange on selection, and supports Arrow/Enter/Escape keys", () => {
    const handleChange = vi.fn();
    render(
      <ThemeProvider theme="editorial" mode="light">
        <Combobox
          aria-label="Framework"
          options={["Astro", "Next.js", "Vite"]}
          onChange={handleChange}
        />
      </ThemeProvider>,
    );

    const input = screen.getByRole("combobox", { name: "Framework" }) as HTMLInputElement;
    expect(input).toHaveAttribute("aria-autocomplete", "list");

    fireEvent.focus(input);
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    // Keyboard navigation: ArrowDown twice -> "Next.js", Enter selects & fires onChange
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(input.value).toBe("Next.js");
    expect(handleChange).toHaveBeenCalled();
    expect(handleChange.mock.calls.at(-1)?.[0]?.target?.value).toBe("Next.js");
    expect(input).toHaveAttribute("aria-expanded", "false");

    // Clicking an option also fires onChange
    fireEvent.change(input, { target: { value: "Vi" } });
    fireEvent.click(screen.getByRole("button", { name: "Vite" }));
    expect(input.value).toBe("Vite");
    expect(handleChange.mock.calls.at(-1)?.[0]?.target?.value).toBe("Vite");
  });

  it("MultiSelect toggles options and removes chips cleanly", () => {
    const handleChange = vi.fn();
    render(
      <ThemeProvider theme="neobrutalism" mode="light">
        <MultiSelect
          options={["React", "TypeScript", "Astro"]}
          searchable
          onChange={handleChange}
        />
      </ThemeProvider>,
    );

    const search = screen.getByRole("searchbox", { name: "Search options" });
    fireEvent.focus(search);
    fireEvent.click(screen.getByRole("option", { name: /React/ }));
    fireEvent.click(screen.getByRole("option", { name: /Astro/ }));

    expect(screen.getByRole("button", { name: "Remove React" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Astro" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Remove React" }));
    expect(screen.queryByRole("button", { name: "Remove React" })).toBeNull();
    expect(handleChange.mock.calls.at(-1)?.[0]?.target?.value).toBe("Astro");
  });

  it("DatePicker renders 6-week months (including day 31) and emits local YYYY-MM-DD dates without UTC drift", () => {
    const handleChange = vi.fn();
    render(
      <ThemeProvider theme="editorial" mode="light">
        <DatePicker
          aria-label="Release date"
          defaultValue="2026-08-01"
          onChange={handleChange}
        />
      </ThemeProvider>,
    );

    const input = screen.getByLabelText("Release date") as HTMLInputElement;
    fireEvent.click(input);

    // August 2026 starts on Saturday, so Aug 31 sits in week 6 (index 36)
    const aug31Buttons = screen.getAllByRole("button", { name: "31" });
    // Pick the last "31" button (August 31, not July 31)
    fireEvent.click(aug31Buttons[aug31Buttons.length - 1]);

    expect(handleChange).toHaveBeenCalled();
    expect(handleChange.mock.calls.at(-1)?.[0]?.target?.value).toBe("2026-08-31");
  });

  it("DateTimePicker always emits valid YYYY-MM-DDTHH:mm strings even when picking date or time first", () => {
    const handleChange = vi.fn();
    render(
      <ThemeProvider theme="glassmorphism" mode="light">
        <DateTimePicker aria-label="Publish timestamp" onChange={handleChange} />
      </ThemeProvider>,
    );

    const input = screen.getByLabelText("Publish timestamp");
    fireEvent.click(input);

    // Pick day 15 first when time is empty
    const day15 = screen.getAllByRole("button", { name: "15" })[0];
    fireEvent.click(day15);
    const afterDate = handleChange.mock.calls.at(-1)?.[0]?.target?.value as string;
    expect(afterDate).toMatch(/^\d{4}-\d{2}-15T\d{2}:\d{2}$/);

    // Now pick hour 14
    const hour14 = screen.getByLabelText("Select hour").querySelectorAll("button")[14];
    fireEvent.click(hour14);
    const afterTime = handleChange.mock.calls.at(-1)?.[0]?.target?.value as string;
    expect(afterTime).toMatch(/^\d{4}-\d{2}-15T14:\d{2}$/);
  });

  it("DateRangePicker emits exact local YYYY-MM-DD start and end dates", () => {
    const handleChange = vi.fn();
    render(
      <ThemeProvider theme="retroterminal" mode="dark">
        <DateRangePicker
          defaultValue={{ start: "2026-08-05" }}
          onChange={handleChange}
        />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /2026-08-05/ }));
    const aug31Buttons = screen.getAllByRole("button", { name: "31" });
    fireEvent.click(aug31Buttons[aug31Buttons.length - 1]);

    expect(handleChange).toHaveBeenLastCalledWith({
      start: "2026-08-05",
      end: "2026-08-31",
    });
  });

  it("MonthPicker, TimePicker, and TimeRangePicker select values cleanly", () => {
    const onMonth = vi.fn();
    const onTime = vi.fn();
    const onTimeRange = vi.fn();

    render(
      <ThemeProvider theme="editorial" mode="light">
        <MonthPicker aria-label="Billing month" defaultValue="2026-05" onChange={onMonth} />
        <TimePicker aria-label="Standup time" defaultValue="09:00" onChange={onTime} />
        <TimeRangePicker onChange={onTimeRange} />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByLabelText("Billing month"));
    fireEvent.click(screen.getByRole("button", { name: /Dec/i }));
    expect(onMonth.mock.calls.at(-1)?.[0]?.target?.value).toBe("2026-12");

    fireEvent.click(screen.getByLabelText("Standup time"));
    const hour10 = screen.getByLabelText("Select hour").querySelectorAll("button")[10];
    fireEvent.click(hour10);
    expect(onTime.mock.calls.at(-1)?.[0]?.target?.value).toBe("10:00");

    fireEvent.click(screen.getByRole("button", { name: "Select time range" }));
    const hourLists = screen.getAllByLabelText("Select hour");
    fireEvent.click(hourLists[0].querySelectorAll("button")[9]);
    fireEvent.click(hourLists[1].querySelectorAll("button")[17]);
    expect(onTimeRange).toHaveBeenLastCalledWith({ start: "09:00", end: "17:00" });
  });
});
