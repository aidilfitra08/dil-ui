export function formatLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatTodayLocalDateKey(): string {
  return formatLocalDateKey(new Date());
}

export function parseLocalDateKey(value?: string): Date | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function getMonthCalendarDays(month: Date): Date[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  return Array.from(
    { length: 42 },
    (_, index) =>
      new Date(
        month.getFullYear(),
        month.getMonth(),
        index - first.getDay() + 1,
      ),
  );
}

export const pickerButtonClass =
  "rounded-(--dil-radius-sm) border border-transparent px-2 py-1 text-(--dil-color-text) transition-colors motion-reduce:transition-none hover:border-(--dil-color-border) hover:bg-(--dil-color-secondary) hover:text-(--dil-color-secondary-foreground) focus-visible:outline-2 focus-visible:outline-(--dil-color-text) cursor-pointer";
