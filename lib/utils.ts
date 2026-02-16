import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-AU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function daysBetween(dateA: Date, dateB: Date) {
  const ms = Math.abs(dateA.getTime() - dateB.getTime());
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}
