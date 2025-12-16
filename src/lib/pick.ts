import { isObject } from './isObject';

/**
 * Creates an object composed of the picked `object` properties.
 *
 * This function is immutable, meaning it returns a new object and does not mutate the original.
 * It only picks enumerable, own properties.
 *
 * @template T The type of the object to pick from.
 * @template K The type of the keys to pick.
 * @param obj The source object.
 * @param keys The property keys to pick.
 * @returns A new object with the picked properties.
 *
 * @example
 * const user = { id: 1, name: 'Alice', age: 30 };
 * pick(user, ['id', 'name']); // { id: 1, name: 'Alice' }
 *
 * const data = { a: 1, b: undefined, c: null };
 * pick(data, ['a', 'b']); // { a: 1, b: undefined }
 *
 * pick(user, ['nonExistentKey']); // {}
 */
export function pick<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Pick<T, K> {
  if (!isObject(obj)) {
    return {} as Pick<T, K>;
  }

  const result = {} as Pick<T, K>;

  for (const key of keys) {
    if (
      Object.prototype.hasOwnProperty.call(obj, key) &&
      Object.prototype.propertyIsEnumerable.call(obj, key)
    ) {
      result[key] = obj[key];
    }
  }

  return result;
}
