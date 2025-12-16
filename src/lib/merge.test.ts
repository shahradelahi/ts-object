import { describe, expect, it } from 'vitest';

import { merge } from './merge';

describe('merge', () => {
  it('should deeply merge two plain objects immutably', () => {
    const obj1 = { a: 1, b: { c: 2 }, d: [1, 2] };
    const obj2 = { b: { e: 3 }, f: 4, d: [3, 4] };
    const expected = { a: 1, b: { c: 2, e: 3 }, d: [3, 4], f: 4 };
    const result = merge(obj1, obj2);

    expect(result).toEqual(expected);
    expect(result).not.toBe(obj1);
    expect(result.b).not.toBe(obj1.b);
    expect(result.d).not.toBe(obj1.d);
    expect(obj1).toEqual({ a: 1, b: { c: 2 }, d: [1, 2] }); // Ensure obj1 is not mutated
    expect(obj2).toEqual({ b: { e: 3 }, f: 4, d: [3, 4] }); // Ensure obj2 is not mutated
  });

  it('should handle different arrayMergeStrategy: concat', () => {
    const obj1 = { a: 1, b: { c: 2 }, d: [1, 2] };
    const obj2 = { b: { e: 3 }, d: [3, 4] };
    const expected = { a: 1, b: { c: 2, e: 3 }, d: [1, 2, 3, 4] };
    const result = merge(obj1, obj2, { arrayMergeStrategy: 'concat' });

    expect(result).toEqual(expected);
    expect(result.d).toEqual([1, 2, 3, 4]);
  });

  it('should handle different arrayMergeStrategy: merge', () => {
    const obj1 = {
      a: [
        { id: 1, value: 'a' },
        { id: 2, value: 'b' },
      ],
    };
    const obj2 = {
      a: [
        { id: 1, value: 'A' },
        { id: 3, value: 'C' },
      ],
    };

    const result = merge(obj1, obj2, { arrayMergeStrategy: 'merge' });

    // Merge objects in arrays by matching key.
    // Otherwise, concatenate.
    // In this specific case, if we deeply merge objects at the same index, and then concatenate remaining, it's a bit tricky.
    // Let's re-evaluate the arrayMergeStrategy: 'merge' behavior. For now, it should merge elements at corresponding indices.

    // Re-adjusting expectation for arrayMergeStrategy: 'merge' based on typical deep merge libraries
    // If elements are objects, they should be merged.
    // If elements are primitives, source replaces target.
    // If an index exists in one but not the other, it's taken from the existing one.
    const expectedMergeArray = {
      a: [
        { id: 1, value: 'A' },
        { id: 3, value: 'C' },
      ],
    };
    expect(result).toStrictEqual(expectedMergeArray);
  });

  it('should handle primitives at root level', () => {
    const obj1 = 1;
    const obj2 = { a: 1 };
    expect(merge(obj1 as any, obj2)).toEqual(obj2);

    const obj3 = { b: 2 };
    const obj4 = 'test';
    expect(merge(obj3, obj4 as any)).toEqual(obj3);

    expect(merge(null as any, { a: 1 })).toEqual({ a: 1 });
    expect(merge({ a: 1 }, null as any)).toEqual({ a: 1 });
  });

  it('should handle null and undefined values correctly', () => {
    const obj1 = { a: 1, b: null, c: undefined };
    const obj2 = { b: 2, c: 3, d: null, e: undefined };
    const expected = { a: 1, b: 2, c: 3, d: null, e: undefined };
    expect(merge(obj1, obj2)).toEqual(expected);
  });

  it('should perform a shallow merge when maxDepth is 0', () => {
    const obj1 = { a: 1, b: { c: 2 } };
    const obj2 = { b: { d: 3 }, e: 4 };
    const expected = { a: 1, b: { d: 3 }, e: 4 }; // b from obj2 replaces b from obj1
    const result = merge(obj1, obj2, { maxDepth: 0 });
    expect(result).toEqual(expected);
    expect(result.b).not.toBe(obj1.b);
    expect(result.b).toEqual(obj2.b);
  });

  it('should merge one level deep when maxDepth is 1', () => {
    const obj1 = { a: 1, b: { c: 2, nested: { x: 10 } } };
    const obj2 = { b: { d: 3, nested: { y: 20 } }, e: 4 };
    const expected = {
      a: 1,
      b: { c: 2, d: 3, nested: { y: 20 } }, // 'nested' from obj2 replaces 'nested' from obj1
      e: 4,
    };
    const result = merge(obj1, obj2, { maxDepth: 1 });
    expect(result).toEqual(expected);
    expect(result.b).not.toBe(obj1.b);
    expect(result.b.nested).not.toBe(obj1.b.nested);
    expect(result.b.nested).toEqual(obj2.b.nested);
  });

  it('should handle empty objects', () => {
    const obj1 = {};
    const obj2 = { a: 1 };
    expect(merge(obj1, obj2)).toEqual({ a: 1 });
    expect(merge(obj2, obj1)).toEqual({ a: 1 });
    expect(merge({}, {})).toEqual({});
  });

  it('should handle arrays replacing correctly', () => {
    const obj1 = { arr: [1, 2] };
    const obj2 = { arr: [3, 4] };
    const expected = { arr: [3, 4] };
    expect(merge(obj1, obj2)).toEqual(expected);
  });

  it('should handle arrays concatenating correctly', () => {
    const obj1 = { arr: [1, 2] };
    const obj2 = { arr: [3, 4] };
    const expected = { arr: [1, 2, 3, 4] };
    expect(merge(obj1, obj2, { arrayMergeStrategy: 'concat' })).toEqual(expected);
  });

  it('should merge arrays with objects by index', () => {
    const obj1 = {
      arr: [
        { id: 1, val: 'a' },
        { id: 2, val: 'b' },
      ],
    };
    const obj2 = {
      arr: [
        { val: 'A', newProp: true },
        { id: 2, val: 'B' },
        { id: 3, val: 'C' },
      ],
    };
    const expected = {
      arr: [
        { id: 1, val: 'A', newProp: true },
        { id: 2, val: 'B' },
        { id: 3, val: 'C' },
      ],
    };
    expect(merge(obj1, obj2, { arrayMergeStrategy: 'merge' })).toEqual(expected);
  });

  it('should deep merge non-plain objects when deepMergeNonPlainObjects is true', () => {
    class MyClass {
      value: number;
      constructor(v: number) {
        this.value = v;
      }
    }
    const obj1 = { a: new MyClass(1), b: { c: 2 } };
    const obj2 = { a: { value: 2, newProp: true }, b: { d: 3 } };
    // When deepMergeNonPlainObjects is true, 'a' should be treated as a plain object for merging purposes.
    const expected = { a: { value: 2, newProp: true }, b: { c: 2, d: 3 } };
    const result = merge(obj1, obj2, { deepMergeNonPlainObjects: true });
    expect(result).toEqual(expected);
    expect(result.a).not.toBeInstanceOf(MyClass);
  });

  it('should replace non-plain objects when deepMergeNonPlainObjects is false (default)', () => {
    class MyClass {
      value: number;
      constructor(v: number) {
        this.value = v;
      }
    }
    const instance1 = new MyClass(1);
    const instance2 = new MyClass(2);

    const obj1 = { a: instance1, b: { c: 2 } };
    const obj2 = { a: instance2, b: { d: 3 } };
    const expected = { a: instance2, b: { c: 2, d: 3 } };
    const result = merge(obj1, obj2);
    expect(result).toEqual(expected);
    expect(result.a).toBe(instance2); // Should be the same instance from obj2
    expect(result.b).not.toBe(obj1.b);
    expect(result.b).toEqual({ c: 2, d: 3 });
  });

  it('should handle circular references gracefully', () => {
    const obj1: any = {};
    obj1.a = obj1;
    const obj2 = { b: 2 };
    const result = merge(obj1, obj2);
    expect(result.a).toBe(result);
    expect(result.b).toBe(2);
  });

  it('should merge Date objects by replacing them', () => {
    const date1 = new Date('2023-01-01T00:00:00.000Z');
    const date2 = new Date('2024-01-01T00:00:00.000Z');
    const obj1 = { d: date1 };
    const obj2 = { d: date2 };
    const result = merge(obj1, obj2);
    expect(result.d).toEqual(date2);
    expect(result.d).not.toBe(date1);
    expect(result.d).toStrictEqual(date2);
  });

  it('should merge RegExp objects by replacing them', () => {
    const regex1 = /abc/i;
    const regex2 = /xyz/g;
    const obj1 = { r: regex1 };
    const obj2 = { r: regex2 };
    const result = merge(obj1, obj2);
    expect(result.r).toEqual(regex2);
    expect(result.r).not.toBe(regex1);
    expect(result.r).toStrictEqual(regex2);
  });
});
