import type { PathLike } from '@/typings';
import { parsePath } from '@/utils/path';

import { isObject } from './isObject';

/**
 * Options for the `unset` function.
 */
interface UnsetOptions {
  /**
   * If `true`, the original object will be mutated. Defaults to `false`.
   * If `obj` is a primitive and `mutate` is `true`, no operation will be performed, and the original primitive will be returned.
   */
  mutate?: boolean;
}

/**
 * Removes a property at a specified path in an object or array.
 * It supports both dot-separated string paths (e.g., "a.b.c") and array paths (e.g., ["a", "b", 0, "c"]).
 *
 * By default, this function is immutable, meaning it returns a new object with the property removed
 * and does not mutate the original object. If `options.mutate` is set to `true`, the original object
 * will be modified.
 *
 * If the path does not exist, no operation will be performed, and the original object (or a new cloned object if immutable) will be returned.
 *
 * @template T The type of the object.
 * @param obj The object or array to modify. If `obj` is not an object, it will be returned as is.
 * @param path The path to the property to remove. Can be a string or an array of strings/numbers.
 * @param options Optional configuration for the unset operation.
 * @returns A new object with the property removed (if `mutate` is `false`), or the mutated original object (if `mutate` is `true`).
 *          If the path does not exist, or `obj` is a primitive and `mutate` is `true`, the original `obj` will be returned unmodified.
 *
 * @example
 * const user = { id: 1, profile: { name: 'Alice' }, tags: ['a', 'b'] };
 *
 * // Immutable unset (default)
 * const newUser = unset(user, 'profile.name');
 * // newUser is { id: 1, profile: {} }
 * // user remains { id: 1, profile: { name: 'Alice' }, tags: ['a', 'b'] }
 *
 * // Mutating unset
 * const mutableUser = { id: 1, profile: { name: 'Alice' } };
 * unset(mutableUser, 'profile.name', { mutate: true });
 * // mutableUser is now { id: 1, profile: {} }
 *
 * // Unset an array element
 * const arr = [{id:1}, {id:2}, {id:3}];
 * const newArr = unset(arr, '1');
 * // newArr is [{id:1}, {id:3}]
 */
export function unset<T>(obj: T, path: PathLike, options?: UnsetOptions): T {
  const { mutate = false } = options || {};
  const pathParts = parsePath(path);

  if (!isObject(obj) || pathParts.length === 0) {
    return obj;
  }

  // If we are mutating, we can directly modify the object
  if (mutate) {
    let current: Record<PropertyKey, any> = obj as Record<PropertyKey, any>;
    for (let i = 0; i < pathParts.length; i++) {
      const part = pathParts[i] as PropertyKey;
      const isLastPart = i === pathParts.length - 1;

      if (!isObject(current)) {
        return obj; // Intermediate path is not an object, cannot unset
      }

      if (isLastPart) {
        const index = typeof part === 'string' ? parseInt(part, 10) : (part as number);
        if (Array.isArray(current) && !isNaN(index)) {
          current.splice(index, 1);
        } else {
          delete (current as any)[part];
        }
      } else {
        if (!(part in current)) {
          return obj; // Path segment does not exist, nothing to unset
        }
        current = current[part];
      }
    }
    return obj;
  } else {
    // Immutable operation
    // We need to clone objects along the path to ensure immutability
    const newRoot = Array.isArray(obj) ? [...(obj as any[])] : { ...(obj as object) };
    let current: Record<PropertyKey, any> = newRoot;
    let currentOriginal: Record<PropertyKey, any> = obj as Record<PropertyKey, any>;

    for (let i = 0; i < pathParts.length; i++) {
      const part = pathParts[i] as PropertyKey;
      const isLastPart = i === pathParts.length - 1;

      if (!isObject(currentOriginal)) {
        return obj; // Intermediate original path is not an object, nothing to unset
      }

      if (!(part in currentOriginal)) {
        return obj; // Path segment does not exist in original, nothing to unset
      }

      if (isLastPart) {
        const index = typeof part === 'string' ? parseInt(part, 10) : (part as number);
        if (Array.isArray(current) && !isNaN(index)) {
          current.splice(index, 1);
        } else {
          delete (current as any)[part];
        }
      } else {
        // Clone the next level if it's an object to maintain immutability
        const originalSegment = currentOriginal[part];
        if (isObject(originalSegment)) {
          current[part] = Array.isArray(originalSegment)
            ? [...originalSegment]
            : { ...originalSegment };
          current = current[part];
          currentOriginal = originalSegment;
        } else {
          // If intermediate segment is not an object, we can't traverse further to unset.
          // Return the original object since no changes can be made.
          return obj;
        }
      }
    }
    return newRoot as T;
  }
}
