import { isObject } from './isObject';

/**
 * Returns an array of a given object's own enumerable property values.
 *
 * This function is a type-safe wrapper around `Object.values`, providing better TypeScript ergonomics.
 *
 * @template T The type of the object.
 * @param obj The object whose own enumerable property values are to be returned.
 * @returns An array of values that represent the given object's own enumerable property values.
 *
 * @example
 * const obj = { a: 1, b: 'hello', c: true };
 * values(obj); // [1, 'hello', true]
 *
 * const arr = ['x', 'y', 'z'];
 * values(arr); // ['x', 'y', 'z']
 */
export function values<T extends object>(obj: T): Array<T[keyof T]> {
  if (!isObject(obj)) {
    return [];
  }
  return Object.values(obj) as Array<T[keyof T]>;
}
