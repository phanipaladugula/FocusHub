import { clsx } from "clsx";

export function cn(...args: Array<string | false | null | undefined>) {
  return clsx(args);
}

export function minutesToHours(minutes: number) {
  return `${(minutes / 60).toFixed(1)}h`;
}

export function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
