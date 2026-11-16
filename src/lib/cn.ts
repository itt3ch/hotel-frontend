/** Об'єднує CSS-класи, відкидаючи хибні значення. */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}
