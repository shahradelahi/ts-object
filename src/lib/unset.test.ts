import { describe, expect, it } from 'vitest';

import { unset } from './unset';

describe('unset', () => {
  const originalObject = {
    a: 1,
    b: {
      c: 2,
      d: { e: 3 },
    },
    f: [{ g: 4 }, 5, [{ h: 6 }]],
    j: null,
    k: undefined,
    l: 'hello',
    m: true,
    z: {
      nestedUndefined: undefined,
      nestedNull: null,
    },
    arr: [10, 20, 30],
  };

  // Immutable tests (default behavior)
  describe('immutable (default behavior)', () => {
    it('should unset a top-level property and return a new object', () => {
      const newObj = unset(originalObject, 'a');
      expect(newObj).toEqual({ ...originalObject, a: undefined });
      expect('a' in newObj).toBe(false);
      expect(originalObject.a).toBe(1);
      expect(newObj).not.toBe(originalObject);
    });

    it('should unset a nested property using dot notation', () => {
      const newObj = unset(originalObject, 'b.c');
      expect((newObj as any).b.c).toBeUndefined();
      expect('c' in (newObj as any).b).toBe(false);
      expect(originalObject.b.c).toBe(2);
      expect((newObj as any).b).not.toBe(originalObject.b);
      expect((newObj as any).b.d).toBe(originalObject.b.d);
    });

    it('should unset a deeply nested property using array path', () => {
      const newObj = unset(originalObject, ['b', 'd', 'e']);
      expect(((newObj as any).b.d as any).e).toBeUndefined();
      expect('e' in ((newObj as any).b.d as any)).toBe(false);
      expect(originalObject.b.d.e).toBe(3);
      expect((newObj as any).b.d).not.toBe(originalObject.b.d);
      expect((newObj as any).b).not.toBe(originalObject.b);
    });

    it('should unset an array element using dot notation', () => {
      const newObj = unset(originalObject, 'f.1');
      expect((newObj as any).f).toEqual([{ g: 4 }, [{ h: 6 }]]);
      expect(originalObject.f[1]).toBe(5);
      expect((newObj as any).f).not.toBe(originalObject.f);
    });

    it('should unset an array element in a nested array', () => {
      const newObj = unset(originalObject, 'f.2.0.h');
      expect(((newObj as any).f[2] as any)[0].h).toBeUndefined();
      expect('h' in ((newObj as any).f[2] as any)[0]).toBe(false);
      expect((originalObject.f[2] as any)[0].h).toBe(6);
      expect(((newObj as any).f[2] as any)[0]).not.toBe((originalObject.f[2] as any)[0]);
      expect((newObj as any).f[2]).not.toBe(originalObject.f[2]);
    });

    it('should return the original object if the path does not exist', () => {
      const newObj = unset(originalObject, 'nonExistent');
      expect(newObj).toEqual(originalObject);
      expect(newObj).toBe(originalObject);
    });

    it('should return the original object if an intermediate path does not exist', () => {
      const newObj = unset(originalObject, 'b.nonExistent.path');
      expect(newObj).toEqual(originalObject);
      expect(newObj).toBe(originalObject);
    });

    it('should return the original object for an empty path', () => {
      const newObj = unset(originalObject, '');
      expect(newObj).toEqual(originalObject);
      expect(newObj).toBe(originalObject);
    });

    it('should return the original object if obj is null or undefined', () => {
      expect(unset(null, 'a')).toBeNull();
      expect(unset(undefined, 'a')).toBeUndefined();
    });

    it('should return the original object if obj is a primitive', () => {
      expect(unset(123, 'a')).toBe(123);
      expect(unset('string', 'a')).toBe('string');
    });

    it('should correctly unset properties on objects with numeric string keys', () => {
      const obj = { '1': { '2': 3 } };
      const newObj = unset(obj, '1.2');
      expect(newObj).toEqual({ '1': {} });
      expect(obj['1']['2']).toBe(3);
    });

    it('should correctly unset properties on objects with special character keys', () => {
      const obj = { 'key-with-dash': { 'another key': 'value' } };
      const newObj = unset(obj, 'key-with-dash.another key');
      expect(newObj).toEqual({ 'key-with-dash': {} });
      expect(obj['key-with-dash']['another key']).toBe('value');
    });

    it('should handle unsetting a property that is already undefined', () => {
      const obj = { a: 1, b: undefined };
      const newObj = unset(obj, 'b');
      expect(newObj).toEqual({ a: 1 });
      expect('b' in newObj).toBe(false);
      expect(obj.b).toBeUndefined();
    });

    it('should handle unsetting a property that is null', () => {
      const obj = { a: 1, b: null };
      const newObj = unset(obj, 'b');
      expect(newObj).toEqual({ a: 1 });
      expect('b' in newObj).toBe(false);
      expect(obj.b).toBeNull();
    });

    it('should handle unsetting array elements using numeric string paths', () => {
      const obj = { arr: [1, 2, 3] };
      const newObj = unset(obj, 'arr.1');
      expect(newObj).toEqual({ arr: [1, 3] });
      expect(obj.arr).toEqual([1, 2, 3]);
    });
  });

  // Mutable tests (mutate: true)
  describe('mutable (mutate: true)', () => {
    it('should mutate the original object for a top-level property', () => {
      const obj = { a: 1, b: 2 };
      const result = unset(obj, 'a', { mutate: true });
      expect('a' in obj).toBe(false);
      expect(obj).toEqual({ b: 2 });
      expect(result).toBe(obj);
    });

    it('should mutate the original object for a nested property', () => {
      const obj = { b: { c: 2, d: 3 } };
      const result = unset(obj, 'b.c', { mutate: true });
      expect('c' in obj.b).toBe(false);
      expect(obj).toEqual({ b: { d: 3 } });
      expect(result).toBe(obj);
    });

    it('should mutate the original object for a deeply nested property', () => {
      const obj = { x: { y: { z: 123 } } };
      const result = unset(obj, ['x', 'y', 'z'], { mutate: true });
      expect('z' in obj.x.y).toBe(false);
      expect(obj).toEqual({ x: { y: {} } });
      expect(result).toBe(obj);
    });

    it('should mutate the original array when unsetting an element', () => {
      const arr = [10, 20, 30];
      const result = unset(arr, '1', { mutate: true });
      expect(arr).toEqual([10, 30]);
      expect(result).toBe(arr);
    });

    it('should not mutate if the path does not exist', () => {
      const obj = { a: 1 };
      const clonedObj = { ...obj };
      const result = unset(obj, 'b', { mutate: true });
      expect(obj).toEqual(clonedObj);
      expect(result).toBe(obj);
    });

    it('should not mutate if an intermediate path does not exist', () => {
      const obj = { a: { b: 1 } };
      const clonedObj = JSON.parse(JSON.stringify(obj));
      const result = unset(obj, 'a.c.d', { mutate: true });
      expect(obj).toEqual(clonedObj);
      expect(result).toBe(obj);
    });

    it('should return original obj if obj is null or undefined (mutable)', () => {
      expect(unset(null, 'a', { mutate: true })).toBeNull();
      expect(unset(undefined, 'a', { mutate: true })).toBeUndefined();
    });

    it('should return original obj if obj is a primitive (mutable)', () => {
      expect(unset(123, 'a', { mutate: true })).toBe(123);
      expect(unset('string', 'a', { mutate: true })).toBe('string');
    });

    it('should correctly unset properties on objects with numeric string keys (mutable)', () => {
      const obj = { '1': { '2': 3 } };
      const result = unset(obj, '1.2', { mutate: true });
      expect(obj).toEqual({ '1': {} });
      expect(result).toBe(obj);
    });

    it('should correctly unset properties on objects with special character keys (mutable)', () => {
      const obj = { 'key-with-dash': { 'another key': 'value' } };
      const result = unset(obj, 'key-with-dash.another key', { mutate: true });
      expect(obj).toEqual({ 'key-with-dash': {} });
      expect(result).toBe(obj);
    });

    it('should handle unsetting a property that is already undefined (mutable)', () => {
      const obj = { a: 1, b: undefined };
      const result = unset(obj, 'b', { mutate: true });
      expect(obj).toEqual({ a: 1 });
      expect('b' in obj).toBe(false);
      expect(result).toBe(obj);
    });

    it('should handle unsetting a property that is null (mutable)', () => {
      const obj = { a: 1, b: null };
      const result = unset(obj, 'b', { mutate: true });
      expect(obj).toEqual({ a: 1 });
      expect('b' in obj).toBe(false);
      expect(result).toBe(obj);
    });

    it('should handle unsetting array elements using numeric string paths (mutable)', () => {
      const obj = { arr: [1, 2, 3] };
      const result = unset(obj, 'arr.1', { mutate: true });
      expect(obj).toEqual({ arr: [1, 3] });
      expect(result).toBe(obj);
    });
  });
});
