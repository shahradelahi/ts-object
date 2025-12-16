import { isPlainObject } from './isPlainObject';
import { keys } from './keys';

/**
 * Checks if `value` is a plain object and contains no enumerable own properties.
 *
 * This function is useful for determining if an object is truly "empty" in the sense
 * that it has no data. It explicitly checks for plain objects to avoid unexpected
 * behavior with other object types (e.g., Dates, RegExps, class instances).
 *
 * @param value The value to check.
 * @returns `true` if `value` is a plain object and has no enumerable own properties, `false` otherwise.
 *
 * @example
 * isEmptyObject({}); // true
 * isEmptyObject({ a: 1 }); // false
 * isEmptyObject([]); // false
 * isEmptyObject(null); // false
 * isEmptyObject(undefined); // false
 * isEmptyObject(new Date()); // false
 *
 * const objWithProto = Object.create({ inherited: 'value' });
 * isEmptyObject(objWithProto); // false (as it's not a plain object by definition of isPlainObject)
 *
 * class MyClass {}
 * isEmptyObject(new MyClass()); // false (as it's not a plain object)
 */
export function isEmptyObject(value: unknown): value is Record<string, never> {
  if (!isPlainObject(value)) {
    return false;
  }
  return keys(value).length === 0;
}
