import { isArray, isNullOrUndefined } from '@se-oss/is';

import { joinPath, parsePath } from '@/utils/path';

import { isObject } from './isObject';

/**
 * Options for the `unflatten` function.
 */
export interface UnflattenObjectOptions {
  /**
   * If `true`, numeric path segments (e.g., '0', '1') will always be treated as
   * string keys for objects, rather than being used to create arrays.
   * Defaults to `false`, meaning numeric segments will create arrays where appropriate.
   */
  convertNumericKeysToString?: boolean;
  /**
   * The maximum depth to unflatten. Defaults to no limit.
   * A depth of 0 means no unflattening (returns a shallow clone of the input object).
   * A depth of 1 unflattens only one level of nested objects.
   */
  maxDepth?: number;
}

/**
 * Unflattens a flattened object into a nested object structure.
 *
 * This function is immutable, meaning it returns a new object and does not mutate the original.
 * It reconstructs objects and arrays based on the keys in the flattened object.
 * Keys like 'a.b.c' will create nested objects, and keys like 'a.0.b' will create arrays with nested objects.
 *
 * @template T The type of the flattened object (Record<string, any>).
 * @param obj The flattened source object.
 * @param options Optional configuration for the unflatten operation.
 * @returns A new, unflattened object.
 *
 * @example
 * const flatObj = {
 *   'a': 1,
 *   'b.c': 2,
 *   'b.d.0': 3,
 *   'b.d.1.e': 4,
 *   'f': null,
 *   'g': undefined,
 * };
 *
 * unflattenObject(flatObj);
 * // => {
 * //      a: 1,
 * //      b: {
 * //        c: 2,
 * //        d: [3, { e: 4 }],
 * //      },
 * //      f: null,
 * //      g: undefined,
 * //    }
 *
 * const flatObjWithBracketNotation = {
 *   'user[name]': 'Alice',
 *   'user[address][city]': 'New York',
 *   'user[address][phones][0]': '123-456-7890',
 *   'user[address][phones][1]': '987-654-3210',
 * };
 *
 * unflattenObject(flatObjWithBracketNotation);
 * // => {
 * //      user: {
 * //        name: 'Alice',
 * //        address: {
 * //          city: 'New York',
 * //          phones: ['123-456-7890', '987-654-3210'],
 * //        },
 * //      },
 * //    }
 *
 * const flatObjNumericAsKeys = {
 *   'config.0.setting': 'value',
 *   'data.1': 'test',
 * };
 *
 * unflattenObject(flatObjNumericAsKeys, { convertNumericKeysToString: true });
 * // => {
 * //      config: {
 * //        '0': { setting: 'value' },
 * //      },
 * //      data: {
 * //        '1': 'test',
 * //      },
 * //    }
 *
 * const flatObjWithDepthLimit = {
 *   'a.b.c': 1,
 *   'a.b.d': 2,
 *   'x.y.z': 3,
 * };
 *
 * unflattenObject(flatObjWithDepthLimit, { maxDepth: 1 });
 * // => {
 * //      a: { 'b.c': 1, 'b.d': 2 },
 * //      x: { 'y.z': 3 },
 * //    }
 */
export function unflattenObject<T extends Record<string, any>>(
  obj: T,
  options?: UnflattenObjectOptions
): Record<string, any> {
  const { convertNumericKeysToString = false, maxDepth = Infinity } = options || {};
  let result: Record<string, any> = {}; // Start as an object

  if (!isObject(obj)) {
    return result;
  }

  // Handle maxDepth 0 explicitly
  if (maxDepth === 0) {
    return { ...obj }; // Return a shallow clone of the input object
  }

  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const value = obj[key];
      const pathParts = parsePath(key);

      // Special handling for root if first part is numeric:
      // If the first path part is numeric, and result is still an empty object,
      // it implies the root should be an array (unless convertNumericKeysToString is true).
      if (
        !convertNumericKeysToString &&
        pathParts.length > 0 &&
        /^\d+$/.test(String(pathParts[0])) &&
        Object.keys(result).length === 0
      ) {
        result = []; // Convert root to an array
      }

      let current: Record<PropertyKey, any> = result;

      for (let i = 0; i < pathParts.length; i++) {
        const part = pathParts[i];
        const isLastPart = i === pathParts.length - 1;

        // If current depth exceeds maxDepth, treat the remaining path as a single key
        if (i >= maxDepth) {
          const remainingPath = joinPath(pathParts.slice(i), {
            separator: '.',
            numericAsKey: true,
          });
          current[remainingPath] = value;
          break; // Stop further unflattening for this path
        }

        // Determine if this part should be treated as a numeric index or a string key
        const currentSegmentIsNumeric = /^\d+$/.test(String(part));
        const normalizedPart: string | number =
          currentSegmentIsNumeric && !convertNumericKeysToString ? Number(part) : String(part);

        if (isLastPart) {
          current[normalizedPart] = value;
        } else {
          // Determine the type of container needed for the *next* segment
          const nextPart = pathParts[i + 1];
          const nextSegmentIsNumeric =
            !convertNumericKeysToString && /^\d+$/.test(String(nextPart));

          if (isNullOrUndefined(current[normalizedPart])) {
            // If the path segment doesn't exist, create it based on the next part's type
            if (nextSegmentIsNumeric) {
              current[normalizedPart] = [];
            } else {
              current[normalizedPart] = {};
            }
          } else {
            // Path segment exists, ensure its type matches what's expected for the next part
            if (nextSegmentIsNumeric && !isArray(current[normalizedPart])) {
              // Should be an array, but it's not (e.g., object or primitive). Overwrite.
              current[normalizedPart] = [];
            } else if (!nextSegmentIsNumeric && isArray(current[normalizedPart])) {
              // Should be an object, but it's an array. Overwrite.
              current[normalizedPart] = {};
            }
            // If it exists and is already the correct type, do nothing (continue using it)
          }
          current = current[normalizedPart];
        }
      }
    }
  }

  return result;
}
