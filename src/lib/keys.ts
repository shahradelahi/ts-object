import { isObject } from './isObject';

/**
 * Returns an array of a given object's own enumerable property names,
 * in the same order as that provided by a for...in loop (when the enumeration order is not guaranteed).
 *
 * This function is a type-safe wrapper around `Object.keys`, providing better TypeScript ergonomics.
 *
 * @template T The type of the object.
 * @param obj The object whose own enumerable properties are to be returned.
 * @returns An array of strings that represent the given object's own enumerable property names.
 *
 * @example
 * const obj = { a: 1, b: 'hello', c: true };
 * keys(obj); // ['a', 'b', 'c']
 *
 * const arr = ['x', 'y', 'z'];
 * keys(arr); // ['0', '1', '2']
 */
export function keys<T extends object>(obj: T): Array<keyof T> {
  if (!isObject(obj)) {
    return [];
  }
  return Object.keys(obj) as Array<keyof T>;
}
