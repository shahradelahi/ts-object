import { isObject } from './isObject';

/**
 * Recursively removes properties with `undefined` values from an object or array.
 *
 * This function creates a new object/array and does not mutate the original.
 * It handles nested objects and arrays.
 *
 * @param obj The object or array to clean.
 * @returns A new object or array with `undefined` properties removed.
 *
 * @example
 * const obj = { a: 1, b: undefined, c: { d: 2, e: undefined }, f: [1, undefined, 3, null] };
 * const cleanedObj = removeUndefined(obj);
 * // cleanedObj is { a: 1, c: { d: 2 }, f: [1, 3, null] }
 */
export function removeUndefined<T>(obj: T): T {
  if (!isObject(obj)) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.filter((item) => item !== undefined).map((item) => removeUndefined(item)) as T;
  }

  if (typeof obj === 'object') {
    const newObj: { [key: string]: any } = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        const value = obj[key] as object | undefined;
        if (value !== undefined) {
          newObj[key] = removeUndefined(value);
        }
      }
    }
    return newObj as T;
  }

  return obj;
}
