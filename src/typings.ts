/**
 * Represents a possible path within an object `T`.
 * It recursively builds a union of string literals representing valid property access paths.
 * For example, for `{ a: { b: string } }`, Path<T> would include "a" and "a.b".
 */
export type Path<T> = T extends object
  ? {
      [K in keyof T]: K extends string
        ? T[K] extends object
          ? K | `${K}.${Path<T[K]>}`
          : // If it's not an object, just include the current key
            K
        : never; // Exclude non-string keys from the path type
    }[keyof T]
  : never;

/**
 * Infers the value type at a given path within an object `T`.
 * K can be a dot-separated string path (e.g., "a.b.c") or an array path (e.g., ["a", "b", 0, "c"]).
 */
export type PathLike = string | (string | number)[];

/**
 * Infers the value type at a given path within an object `T`.
 * K can be a dot-separated string path (e.g., "a.b.c") or an array path (e.g., ["a", "b", 0, "c"]).
 */
export type PathValue<T, K extends PathLike> = K extends keyof T
  ? T[K]
  : K extends `${infer Head}.${infer Tail}`
    ? PathValue<T[Head & keyof T], Tail extends string | (string | number)[] ? Tail : never>
    : K extends (infer Head)[]
      ? Head extends keyof T
        ? T[Head]
        : Head extends string | number
          ? K extends [Head, ...infer Rest]
            ? PathValue<T[Head & keyof T], Rest extends (string | number)[] ? Rest : never>
            : never
          : never
      : K extends keyof T
        ? T[K]
        : unknown;
