import { joinPath } from '@/utils/path';

import { isObject } from './isObject';

/**
 * Options for the `flatten` function.
 */
export interface FlattenObjectOptions {
  /**
   * The separator to use for joining path segments. Defaults to '.'.
   */
  separator?: string;
  /**
   * The maximum depth to flatten. Defaults to no limit.
   * A depth of 0 means no flattening (returns a shallow clone).
   * A depth of 1 flattens only one level of nested objects.
   */
  maxDepth?: number;
}

/**
 * Flattens a nested object into a new object with string keys representing paths.
 *
 * This function is immutable, meaning it returns a new object and does not mutate the original.
 * It handles nested objects and arrays, preserving array indices in the path.
 *
 * @template T The type of the object to flatten.
 * @param obj The source object.
 * @param options Optional configuration for the flatten operation.
 * @returns A new, flattened object.
 *
 * @example
 * const obj = {
 *   a: 1,
 *   b: {
 *     c: 2,
 *     d: [3, { e: 4 }],
 *   },
 *   f: null,
 *   g: undefined,
 * };
 *
 * flattenObject(obj);
 * // => {
 * //      'a': 1,
 * //      'b.c': 2,
 * //      'b.d.0': 3,
 * //      'b.d.1.e': 4,
 * //      'f': null,
 * //      'g': undefined
 * //    }
 *
 * flattenObject(obj, { separator: '_' });
 * // => {
 * //      'a': 1,
 * //      'b_c': 2,
 * //      'b_d_0': 3,
 * //      'b_d_1_e': 4,
 * //      'f': null,
 * //      'g': undefined
 * //    }
 *
 * flattenObject(obj, { maxDepth: 1 });
 * // => {
 * //      'a': 1,
 * //      'b': { c: 2, d: [3, { e: 4 }] },
 * //      'f': null,
 * //      'g': undefined
 * //    }
 */
export function flattenObject<T extends object>(
  obj: T,
  options?: FlattenObjectOptions
): Record<string, any> {
  const { separator = '.', maxDepth = Infinity } = options || {};
  const result: Record<string, any> = {};

  function recurse(
    current: Record<PropertyKey, any>,
    currentPath: (string | number)[],
    depth: number
  ) {
    // If it's not an object (primitive, null, undefined) or maxDepth is reached,
    // treat it as a leaf node and add to the result.
    if (!isObject(current) || depth >= maxDepth) {
      const fullPath = joinPath(currentPath, { separator, numericAsKey: true });
      // Only add if there's an actual path segment (not for the root object itself if it's not nested)
      if (fullPath !== '') {
        result[fullPath] = current;
      } else if (!currentPath.length && isObject(current)) {
        // Special case for an empty object passed as the root, or if maxDepth=0 for the root object
        // If currentPath is empty, it means we are at the root, and we should just add the value directly.
        // This case should be handled by the initial call to flatten, not the recursion for inner nodes.
        // However, if maxDepth is 0, we should return a shallow clone of the root object if it's an object.
        // The current implementation of `recurse` treats maxDepth=0 on the *first call* as not flattening.
        // Let's reconsider this.
        if (depth === 0 && maxDepth === 0) {
          Object.assign(result, current); // Shallow clone if maxDepth is 0 at root
        }
      }
      return;
    }

    const keysToIterate = Object.keys(current);

    // If an object/array is empty, and it has a path, add it as is (empty object/array).
    // This handles cases like `flattenObject({ a: {} })` -> `{'a': {}}` when maxDepth=1
    // or `flattenObject({ a: {} })` -> `{'a': {}}`
    if (keysToIterate.length === 0) {
      const fullPath = joinPath(currentPath, { separator, numericAsKey: true });
      if (fullPath !== '') {
        result[fullPath] = current;
      } else {
        // If it's the root empty object, return an empty object directly
        // This prevents `flattenObject({})` from returning `undefined`
        Object.assign(result, current);
      }
      return;
    }

    // Recurse for each key
    for (const key of keysToIterate) {
      const newPath = [...currentPath, key];
      recurse(current[key], newPath, depth + 1);
    }
  }

  // Handle the edge case where obj itself is a primitive or null/undefined
  if (!isObject(obj)) {
    return {}; // Cannot flatten a non-object to a key-value pair
  }

  // Handle maxDepth 0 explicitly for the root object
  if (maxDepth === 0) {
    return { ...obj }; // Return a shallow clone of the root object
  }

  recurse(obj, [], 0);

  return result;
}
