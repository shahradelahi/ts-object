import { isNullOrUndefined, isUndefined } from '@se-oss/is';

import type { PathLike, PathValue } from '@/typings';
import { parsePath } from '@/utils/path';

import { isObject } from './isObject';

/**
 * Safely retrieves a nested property from an object or array using a path.
 * It supports both dot-separated string paths (e.g., "a.b.c") and array paths (e.g., ["a", "b", 0, "c"]).
 *
 * If the path does not exist or the resolved value is `undefined`, the `defaultValue` will be returned.
 *
 * This function does not mutate the original object.
 *
 * @template T The type of the object.
 * @template K The type of the path.
 * @param obj The object or array to query.
 * @param path The path to the property to retrieve. Can be a string or an array of strings/numbers.
 * @param defaultValue The value to return if the resolved value is `undefined`.
 * @returns The value at the specified path, or the `defaultValue` if not found/undefined.
 *
 * @example
 * const user = { id: 1, profile: { name: 'Alice', address: { street: '123 Main' } }, tags: ['a', 'b'] };
 *
 * get(user, 'profile.name'); // 'Alice'
 * get(user, ['profile', 'address', 'street']); // '123 Main'
 * get(user, 'tags.0'); // 'a'
 * get(user, ['tags', 1]); // 'b'
 * get(user, 'profile.age', 30); // 30 (default value)
 * get(user, 'non.existent.path'); // undefined
 * get(user, 'profile.address.city', 'N/A'); // 'N/A'
 */
export function get<T, K extends PathLike, D = undefined>(
  obj: T,
  path: K,
  defaultValue?: D
): PathValue<T, K> | D {
  if (!isObject(obj)) {
    return defaultValue as D;
  }

  const pathParts = parsePath(path);

  let current: Record<PropertyKey, any> = obj;
  for (let i = 0; i < pathParts.length; i++) {
    const part = pathParts[i] as PropertyKey;

    if (isNullOrUndefined(current)) {
      return defaultValue as D;
    }

    if (isObject(current) && part in current) {
      current = current[part];
    } else {
      return defaultValue as D;
    }
  }

  return isUndefined(current) ? (defaultValue as D) : current;
}
