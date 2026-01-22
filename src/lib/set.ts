import { isArray } from '@se-oss/is';

import type { PathLike } from '@/typings';
import { parsePath } from '@/utils/path';

import { isObject } from './isObject';

/**
 * Options for the `set` function.
 */
interface SetOptions {
  /**
   * If `true`, the original object will be mutated. Defaults to `false`.
   * If `obj` is a primitive and `mutate` is `true`, no operation will be performed, and the original primitive will be returned.
   */
  mutate?: boolean;
  /**
   * If `true`, intermediate objects/arrays will be created if they do not exist along the path. Defaults to `true`.
   * If `false` and a path segment does not exist, no operation will be performed, and the original object will be returned.
   */
  createMissing?: boolean;
}

/**
 * Sets a value at a specified path in an object or array.
 * It supports both dot-separated string paths (e.g., "a.b.c") and array paths (e.g., ["a", "b", 0, "c"]).
 *
 * By default, this function is immutable, meaning it returns a new object with the updated value
 * and does not mutate the original object. If `options.mutate` is set to `true`, the original object
 * will be modified.
 *
 * Intermediate objects or arrays are created by default if they do not exist along the path.
 * This behavior can be controlled with `options.createMissing`.
 *
 * @template T The type of the object. Should be an object or array type.
 * @template V The type of the value to set.
 * @param obj The object or array to modify. If `obj` is not an object and `mutate` is `false`, a new object/array will be created as the base.
 *            If `obj` is primitive and `mutate` is `true`, no operation will be performed, and the original primitive will be returned.
 * @param path The path to the property to set. Can be a string or an array of strings/numbers.
 * @param value The value to set at the specified path.
 * @param options Optional configuration for the set operation.
 * @returns A new object with the updated value (if `mutate` is `false`), or the mutated original object (if `mutate` is `true`).
 *          If `createMissing` is `false` and a path segment is missing, or if `obj` is a primitive and `mutate` is `true`, the original `obj` will be returned unmodified.
 *
 * @example
 * const user = { id: 1, profile: { name: 'Alice' }, tags: ['a', 'b'] };
 *
 * // Immutable update (default)
 * const newUser = set(user, 'profile.name', 'Bob');
 * // newUser is { id: 1, profile: { name: 'Bob' }, tags: ['a', 'b'] }
 * // user remains { id: 1, profile: { name: 'Alice' }, tags: ['a', 'b'] }
 *
 * // Mutating update
 * const mutableUser = { id: 1, profile: { name: 'Alice' } };
 * set(mutableUser, 'profile.name', 'Charlie', { mutate: true });
 * // mutableUser is now { id: 1, profile: { name: 'Charlie' } }
 *
 * // Create missing path
 * const obj = {};
 * const newObj = set(obj, 'a.b.c', 123);
 * // newObj is { a: { b: { c: 123 } } }
 *
 * // Do not create missing path
 * const anotherObj = {};
 * const sameObj = set(anotherObj, 'a.b.c', 123, { createMissing: false });
 * // sameObj is {}
 */
export function set<T, V>(obj: T, path: PathLike, value: V, options?: SetOptions): T {
  const { mutate = false, createMissing = true } = options || {};
  const pathParts = parsePath(path);

  if (pathParts.length === 0) {
    return obj; // No path, no operation
  }

  // Handle primitive 'obj' (including null/undefined)
  if (!isObject(obj)) {
    if (mutate) {
      return obj; // Cannot mutate a primitive
    } else {
      // If immutable and obj is primitive, create a new root object/array
      const firstPartIsIndex = /^\d+$/.test(String(pathParts[0]));
      obj = (firstPartIsIndex ? [] : {}) as T;
    }
  }

  if (mutate) {
    let current: Record<PropertyKey, any> = obj as Record<PropertyKey, any>;
    for (let i = 0; i < pathParts.length; i++) {
      const part = pathParts[i] as PropertyKey;
      const isLastPart = i === pathParts.length - 1;

      if (isLastPart) {
        current[part] = value;
      } else {
        if (!isObject(current[part])) {
          if (createMissing) {
            const nextPartIsIndex = /^\d+$/.test(String(pathParts[i + 1]));
            current[part] = nextPartIsIndex ? [] : {};
          } else {
            return obj; // Cannot traverse, not creating missing
          }
        }
        current = current[part];
      }
    }
    return obj;
  } else {
    // Immutable update
    // Create a shallow clone of the root object/array
    const newRoot = isArray(obj) ? [...(obj as any[])] : { ...(obj as object) };
    let current: Record<PropertyKey, any> = newRoot;
    let currentOriginal: Record<PropertyKey, any> = obj as Record<PropertyKey, any>;

    for (let i = 0; i < pathParts.length; i++) {
      const part = pathParts[i] as PropertyKey;
      const isLastPart = i === pathParts.length - 1;

      if (isLastPart) {
        current[part] = value;
      } else {
        const nextPartIsIndex = /^\d+$/.test(String(pathParts[i + 1]));
        const originalSegment = currentOriginal?.[part];

        if (!isObject(originalSegment)) {
          // Path segment does not exist or is a primitive in the original object
          if (createMissing) {
            current[part] = nextPartIsIndex ? [] : {};
          } else {
            // Not creating missing, return the original object
            return obj;
          }
        } else {
          // Path segment exists and is an object in original, so clone it
          current[part] = isArray(originalSegment) ? [...originalSegment] : { ...originalSegment };
        }
        current = current[part];
        currentOriginal = originalSegment; // Move original reference forward
      }
    }
    return newRoot as T;
  }
}
