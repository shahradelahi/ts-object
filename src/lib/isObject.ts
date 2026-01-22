import { is } from '@se-oss/is';

/**
 * Checks if `value` is an object and not `null`.
 * This function returns `true` for plain objects, arrays, Dates, RegExps, and class instances,
 * but `false` for primitives (string, number, boolean, symbol, bigint),
 * `null`, `undefined`, and functions.
 *
 * @param value The value to check.
 * @returns `true` if `value` is a non-null object, `false` otherwise.
 *
 * @example
 * isObject({}); // true
 * isObject([]); // true
 * isObject(new Date()); // true
 * isObject(/abc/); // true
 * isObject(null); // false
 * isObject(undefined); // false
 * isObject(1); // false
 * isObject('hello'); // false
 * isObject(() => {}); // false
 */
export function isObject(value: unknown): value is object {
  return is.object(value) && !is.function(value);
}
