import { isArray, isNumber, isString } from '@se-oss/is';

import type { PathLike } from '@/typings';

/**
 * Options for the `joinPath` function.
 */
export interface JoinPathOptions {
  /**
   * The separator to use for joining path segments. Defaults to '.'.
   */
  separator?: string;
  /**
   * If `true`, numeric path segments will be treated as regular string keys
   * and joined with the `separator`, instead of being converted to bracket notation (e.g., 'a.0.b' instead of 'a[0].b').
   * Defaults to `false`.
   */
  numericAsKey?: boolean;
}

/**
 * Helper function to parse a path into an array of segments.
 */
export function parsePath(path: PathLike): (string | number)[] {
  return isArray(path) ? path : String(path).match(/[^.[\]]+/g) || [];
}

/**
 * Converts a PathLike (string or array of strings/numbers) into an array of path segments.
 * @param path The path to convert.
 * @returns An array of path segments.
 */
export function toPath(path: PathLike): (string | number)[] {
  return parsePath(path);
}

/**
 * Joins an array of path segments into a string path, allowing customization of the separator and numeric key handling.
 * By default, numeric segments are treated as array indices and are enclosed in bracket notation (e.g., `[0]`).
 * If `numericAsKey` is `true`, numeric segments are treated as regular string keys and joined with the `separator`.
 *
 * @param parts An array of path segments.
 * @param options Optional configuration for the join operation.
 * @returns A string path with segments joined by the specified separator or dot ('.') by default.
 */
export function joinPath(parts: (string | number)[], options?: JoinPathOptions): string {
  const { separator = '.', numericAsKey = false } = options || {};
  if (parts.length === 0) {
    return '';
  }
  return parts.reduce((acc: string, part: string | number) => {
    const isNumericPart = isNumber(part) || (isString(part) && /^\d+$/.test(part));

    if (isNumericPart && !numericAsKey) {
      // If it's a numeric part and not treating as a key, use bracket notation
      return acc ? `${acc}[${part}]` : String(part);
    } else {
      // Otherwise (string part, or numeric part treated as key), use the specified separator
      return acc ? `${acc}${separator}${part}` : String(part);
    }
  }, '');
}
