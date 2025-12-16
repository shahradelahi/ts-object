import { isPlainObject } from './isPlainObject';

/**
 * Creates a shallow clone of a plain object.
 *
 * This function is immutable, meaning it returns a new object and does not mutate the original.
 * It only clones plain objects. If the input is not a plain object or is `null`/`undefined`,
 * it returns the input value as is.
 *
 * @template T The type of the object to clone.
 * @param obj The source object.
 * @returns A new, shallow-cloned object, or the original value if it's not a plain object.
 *
 * @example
 * const original = { a: 1, b: { c: 2 } };
 * const cloned = clone(original);
 *
 * console.log(cloned); // { a: 1, b: { c: 2 } }
 * console.log(cloned === original); // false
 * console.log(cloned.b === original.b); // true (shallow clone)
 *
 * clone([1, 2, 3]); // [1, 2, 3] (arrays are not cloned, returned as is)
 * clone(new Date()); // Date object returned as is
 * clone(null); // null
 * clone(123); // 123
 */
export function clone<T>(obj: T): T {
  if (!isPlainObject(obj)) {
    return obj;
  }

  // Use Object.assign to create a shallow clone, preserving the prototype.
  // Object.assign copies all enumerable own properties (including symbols).
  return Object.assign(Object.create(Object.getPrototypeOf(obj)), obj);
}
