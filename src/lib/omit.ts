import { isObject } from './isObject';

/**
 * Creates an object composed of the `object` properties that are not in the list of `keys` to omit.
 *
 * This function is immutable, meaning it returns a new object and does not mutate the original.
 * It only omits enumerable, own properties.
 *
 * @template T The type of the object to omit from.
 * @template K The type of the keys to omit.
 * @param obj The source object.
 * @param keys The property keys to omit.
 * @returns A new object with the specified properties omitted.
 *
 * @example
 * const user = { id: 1, name: 'Alice', age: 30 };
 * omit(user, ['age']); // { id: 1, name: 'Alice' }
 *
 * const data = { a: 1, b: undefined, c: null };
 * omit(data, ['b']); // { a: 1, c: null }
 *
 * omit(user, ['nonExistentKey']); // { id: 1, name: 'Alice', age: 30 }
 */
export function omit<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Omit<T, K> {
  if (!isObject(obj)) {
    return {} as Omit<T, K>;
  }

  const result = {} as Omit<T, K>;
  const keysToOmit = new Set(keys);

  const allKeys = [
    ...(Object.keys(obj) as (keyof T)[]),
    ...(Object.getOwnPropertySymbols(obj) as (keyof T)[]),
  ];

  for (const key of allKeys) {
    // Ensure it's an own enumerable property and not in the keysToOmit set
    if (Object.prototype.propertyIsEnumerable.call(obj, key) && !keysToOmit.has(key as K)) {
      result[key as Exclude<keyof T, K>] = obj[key] as T[Exclude<keyof T, K>];
    }
  }

  return result;
}
