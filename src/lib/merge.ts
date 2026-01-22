import { isArray } from '@se-oss/is';

import { clone } from './clone';
import { isObject } from './isObject';
import { isPlainObject } from './isPlainObject';

/**
 * Defines how arrays are handled during the merge operation.
 * - 'replace': The source array will completely replace the target array.
 * - 'concat': The source array's elements will be concatenated to the target array.
 * - 'merge': Elements at the same index will be recursively merged (if both are objects/arrays).
 *            If one is not an object/array, the source element replaces the target.
 */
export type ArrayMergeStrategy = 'replace' | 'concat' | 'merge';

/**
 * Options for the `merge` function.
 */
export interface MergeOptions {
  /**
   * The maximum depth to deeply merge. Defaults to `Infinity`.
   * A depth of 0 means no merging (returns a shallow clone of `object`).
   * A depth of 1 merges only the top-level properties.
   */
  maxDepth?: number;
  /**
   * The strategy to use when merging arrays. Defaults to 'replace'.
   */
  arrayMergeStrategy?: ArrayMergeStrategy;
  /**
   * If `true`, non-plain objects (e.g., class instances, Dates, RegExps) will be deeply merged.
   * If `false` (default), non-plain objects are replaced by their source counterpart.
   */
  deepMergeNonPlainObjects?: boolean;
}

/**
 * Recursively merges properties from `source` object into `object`.
 *
 * This function is immutable by default, meaning it returns a new object and
 * does not mutate the original `object` or `source` objects.
 * It performs a deep merge for plain objects and arrays.
 *
 * @template T The type of the target object.
 * @template U The type of the source object.
 * @param object The target object.
 * @param source The source object to merge from.
 * @param options Optional configuration for the merge operation.
 * @returns A new object with properties from `source` deeply merged into `object`.
 *
 * @example
 * const obj1 = { a: 1, b: { c: 2 }, d: [1, 2] };
 * const obj2 = { b: { e: 3 }, d: [3, 4], f: 5 };
 *
 * merge(obj1, obj2);
 * // => { a: 1, b: { c: 2, e: 3 }, d: [3, 4], f: 5 } (default arrayMergeStrategy: 'replace')
 *
 * merge(obj1, obj2, { arrayMergeStrategy: 'concat' });
 * // => { a: 1, b: { c: 2, e: 3 }, d: [1, 2, 3, 4], f: 5 }
 *
 * const obj3 = { a: { b: 1 } };
 * const obj4 = { a: { c: 2 } };
 * merge(obj3, obj4, { maxDepth: 0 });
 * // => { a: { c: 2 } } (shallow merge, original 'a' replaced)
 *
 * const obj5 = { a: 1, b: { c: 2 } };
 * const obj6 = { b: { d: 3 } };
 * merge(obj5, obj6, { maxDepth: 1 });
 * // => { a: 1, b: { d: 3 } } ('c' is lost because b is replaced at depth 1)
 */
export function merge<T extends object, U extends object>(
  object: T,
  source: U,
  options?: MergeOptions
): T & U {
  const {
    maxDepth = Infinity,
    arrayMergeStrategy = 'replace',
    deepMergeNonPlainObjects = false,
  } = options || {};

  // If both are not objects, source replaces object
  if (!isObject(object) && !isObject(source)) {
    return source as T & U;
  }
  // If object is not an object but source is, return a clone of source
  if (!isObject(object)) {
    return clone(source) as T & U;
  }
  // If source is not an object but object is, return a clone of object
  if (!isObject(source)) {
    return clone(object) as T & U;
  }

  // Special case for maxDepth 0: perform a shallow merge (clone of object, then assign source's direct properties)
  if (maxDepth === 0) {
    // Create a shallow clone of the target object
    const result = (isArray(object) ? [...(object as any[])] : { ...object }) as T & U;

    // Assign properties from the source object, effectively a shallow merge
    Object.assign(result, source);

    return result;
  }

  // Use a WeakMap to handle circular references during the merge process. This cache is unique to each top-level merge call.
  const cache = new WeakMap<any, any>();

  const mergeInternal = (target: any, src: any, currentDepth: number): any => {
    // If target and src are the same reference, return target.
    if (target === src) {
      return target;
    }

    // Handle primitives: source always wins.
    // This also acts as a base case for recursion.
    if (!isObject(target) || !isObject(src)) {
      return src;
    }

    // If target is an object and has been processed in this merge path, return its cached output
    if (cache.has(target)) {
      return cache.get(target);
    }

    // Handle Arrays
    if (isArray(target) || isArray(src)) {
      if (!isArray(target) || !isArray(src)) {
        // If one is an array and the other is not, the source replaces the target.
        return clone(src);
      }

      // Both are arrays
      switch (arrayMergeStrategy) {
        case 'replace':
          return clone(src);
        case 'concat':
          // Concat and clone all elements to ensure immutability
          return [...target, ...src].map((item) => clone(item));
        case 'merge': {
          // Merge arrays by index, deeply merging elements if they are objects/arrays
          const maxLength = Math.max(target.length, src.length);
          const mergedArr = Array.from({ length: maxLength }, (_, i) => {
            const targetVal = target[i];
            const srcVal = src[i];

            if (targetVal === undefined) {
              return clone(srcVal);
            }
            if (srcVal === undefined) {
              return clone(targetVal);
            }
            // If we are at maxDepth, or next depth would exceed maxDepth, replace with clone of srcVal
            if (currentDepth + 1 > maxDepth) {
              return clone(srcVal);
            } else {
              return mergeInternal(targetVal, srcVal, currentDepth + 1);
            }
          });
          return mergedArr;
        }
        default:
          return clone(src); // Default to replace if strategy is unknown
      }
    }

    // Handle non-plain objects: source replaces target unless deepMergeNonPlainObjects is true
    if ((!isPlainObject(target) || !isPlainObject(src)) && !deepMergeNonPlainObjects) {
      return clone(src);
    }

    // Both are plain objects (or deepMergeNonPlainObjects is true for non-plain objects)
    const output = (isArray(target) ? [] : {}) as Record<PropertyKey, any>;

    // Store clone in cache to handle circular refs.
    cache.set(target, output);

    const targetObj = target as Record<PropertyKey, any>;
    const srcObj = src as Record<PropertyKey, any>;

    // Iterate over properties from both target and source to combine keys
    const allKeys = new Set([...Object.keys(targetObj), ...Object.keys(srcObj)]);

    for (const key of allKeys) {
      const targetVal = targetObj[key];
      const srcVal = srcObj[key];

      const targetHasKey = Object.prototype.hasOwnProperty.call(targetObj, key);
      const srcHasKey = Object.prototype.hasOwnProperty.call(srcObj, key);

      if (targetHasKey && srcHasKey) {
        // Key exists in both
        if (isObject(targetVal) && isObject(srcVal) && currentDepth < maxDepth) {
          output[key] = mergeInternal(targetVal, srcVal, currentDepth + 1);
        } else {
          // One or both are not objects, or maxDepth reached, src wins.
          // If srcVal is a circular ref to target's parent, handle it.
          if (srcVal === target) {
            output[key] = output;
          } else {
            output[key] = clone(srcVal);
          }
        }
      } else if (targetHasKey) {
        // Key only in target.
        // If targetVal is a circular ref to target's parent, handle it.
        if (targetVal === target) {
          output[key] = output;
        } else {
          output[key] = clone(targetVal);
        }
      } else if (srcHasKey) {
        // Key only in source.
        // If srcVal is a circular ref to target's parent, handle it.
        if (srcVal === target) {
          output[key] = output;
        } else {
          output[key] = clone(srcVal);
        }
      }
    }

    return output;
  };

  // Now both 'object' and 'source' are guaranteed to be objects.
  return mergeInternal(object, source, 0);
}
