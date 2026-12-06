import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// WebP versions of the card thumbnails (800, 1600 and 2400 px wide) live next to the JPG.
export function cardWebpSrcSet(url?: string): string | undefined {
  const m = url?.match(/^\/projects\/cards\/([\w-]+)\.jpg$/)
  if (!m) return undefined
  return [800, 1600, 2400].map((w) => `/projects/cards/${m[1]}-${w}.webp ${w}w`).join(", ")
}
