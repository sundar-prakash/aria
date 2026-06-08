import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merges Tailwind CSS class names, resolving conflicts intelligently.
 *
 * @param inputs - Class values to merge
 * @returns Merged class string
 *
 * @example
 * cn('text-red-500', 'text-blue-500') // → 'text-blue-500'
 * cn('px-4 py-2', condition && 'bg-blue-500') // → conditional classes
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
