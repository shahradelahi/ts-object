import { isObject } from './isObject';

/**
 * Creates a new object by picking properties from the input `obj`
 * for which the `predicate` function returns `true`.
 *
 * This function is immutable, meaning it returns a new object and does not mutate the original.
 * It only considers own, enumerable properties of the object.
 *
 * @template T The type of the object to iterate over.
 * @param obj The source object.
 * @param predicate The function invoked per iteration. It receives `(value, key)` as arguments.
 *                  Return `true` to pick the property, `false` to omit it.
 * @returns A new object with properties picked based on the predicate.
 *
 * @example
 * const data = { a: 1, b: 2, c: 3, d: 4 };
 * pickBy(data, (value) => value % 2 === 0);
 * // => { b: 2, d: 4 }
 *
 * const users = {
 *   'fred': { user: 'fred', age: 40, active: false },
 *   'barney': { user: 'barney', age: 36, active: true }
 * };
 * pickBy(users, (user) => user.active);
 * // => { barney: { user: 'barney', age: 36, active: true } }
 *
 * pickBy({}, (value, key) => true);
 * // => {}
 */
export function pickBy<T extends object>(
  obj: T,
  predicate: (value: T[keyof T], key: keyof T) => boolean
): Partial<T> {
  if (!isObject(obj)) {
    return {};
  }

  const result: Partial<T> = {};

  const allKeys = [
    ...(Object.keys(obj) as (keyof T)[]),
    ...(Object.getOwnPropertySymbols(obj) as (keyof T)[]),
  ];

  for (const key of allKeys) {
    if (Object.prototype.propertyIsEnumerable.call(obj, key)) {
      const value = obj[key];
      if (predicate(value, key)) {
        result[key] = value;
      }
    }
  }

  return result;
}
