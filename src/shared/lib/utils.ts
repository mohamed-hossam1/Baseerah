export type ClassValue = string | number | false | null | undefined

/** Join truthy class names. Dependency-free replacement for clsx + tailwind-merge. */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(' ')
}