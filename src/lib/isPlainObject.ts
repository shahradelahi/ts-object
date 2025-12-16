import { isObject } from './isObject';

/**
 * Checks if `value` is a plain object. A plain object is an object created by
 * the `Object` constructor or one with a `[[Prototype]]` of `null`.
 *
 * This function is useful for distinguishing between vanilla JavaScript objects
 * and other object types (e.g., arrays, functions, class instances, DOM elements).
 *
 * @param value The value to check.
 * @returns `true` if `value` is a plain object, `false` otherwise.
 *
 * @example
 * isPlainObject({}); // true
 * isPlainObject(Object.create(null)); // true
 * isPlainObject(new Date()); // false
 * isPlainObject([]); // false
 * isPlainObject(1); // false
 * isPlainObject(null); // false
 */
export function isPlainObject(value: unknown): value is Record<string, any> {
  if (!isObject(value)) {
    return false;
  }

  const proto = Object.getPrototypeOf(value);
  if (proto === null) {
    return true; // Object.create(null)
  }

  // Check if the prototype is the base Object.prototype
  return proto === Object.prototype;
}
