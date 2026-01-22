import { isUndefined } from '@se-oss/is';

import type { PathLike } from '@/typings';
import { parsePath } from '@/utils/path';

import { isObject } from './isObject';

/**
 * Checks if a nested property exists on an object or array at a given path
 * and if its resolved value is not `undefined`.
 *
 * It supports both dot-separated string paths (e.g., "a.b.c") and array paths (e.g., ["a", "b", 0, "c"]).
 *
 * @template T The type of the object.
 * @param obj The object or array to query.
 * @param path The path to the property to check. Can be a string or an array of strings/numbers.
 * @returns `true` if the property exists at the specified path and its value is not `undefined`, `false` otherwise.
 *
 * @example
 * const user = { id: 1, profile: { name: 'Alice' }, tags: ['a', undefined, 'b'], optional: undefined, nullable: null };
 *
 * has(user, 'profile.name'); // true
 * has(user, ['profile', 'name']); // true
 * has(user, 'tags.0'); // true
 * has(user, 'tags.1'); // false (value is undefined)
 * has(user, 'tags.2'); // true
 * has(user, 'optional'); // false (value is undefined)
 * has(user, 'nullable'); // true (value is null)
 * has(user, 'non.existent.path'); // false
 */
export function has<T>(obj: T, path: PathLike): boolean {
  if (!isObject(obj)) {
    return false;
  }

  const pathParts = parsePath(path);

  let current: Record<PropertyKey, any> = obj;
  for (let i = 0; i < pathParts.length; i++) {
    const part = pathParts[i] as PropertyKey;

    // Ensure current is an object before attempting property access
    if (!isObject(current)) {
      return false;
    }

    // Check if the current part exists as an own property
    // Coerce 'part' to PropertyKey to satisfy TypeScript, as the regex ensures it's a valid key string.
    if (!Object.prototype.hasOwnProperty.call(current, part as PropertyKey)) {
      return false;
    }

    current = current[part];
  }

  // The path exists and all intermediate properties were found as own properties.
  // Now, check if the final resolved value is not undefined.
  return !isUndefined(current);
}
