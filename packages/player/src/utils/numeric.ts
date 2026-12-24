/**
 * Coerces a value to a finite number, falling back to `fallback` when the
 * value is not already a finite number (e.g. a non-numeric string sourced
 * from a parsed manifest attribute). Prevents manifest-derived values such
 * as DASH `width`/`height` from reaching the UI layer as arbitrary strings.
 * @internal
 */
export function toFiniteNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? value
    : fallback
}
