import { describe, expect, it } from 'vitest';

import { set } from './set';

describe('set', () => {
  describe('immutable (default behavior)', () => {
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
    };

    it('should set a top-level property and return a new object', () => {
      const newObj = set(originalObject, 'a', 100);
      expect(newObj).toEqual({ ...originalObject, a: 100 });
      expect(originalObject.a).toBe(1);
      expect(newObj).not.toBe(originalObject);
    });

    it('should set a nested property using dot notation', () => {
      const newObj = set(originalObject, 'b.c', 200);
      expect((newObj as any).b.c).toBe(200);
      expect(originalObject.b.c).toBe(2);
      expect((newObj as any).b).not.toBe(originalObject.b);
      expect((newObj as any).b.d).toBe(originalObject.b.d);
    });

    it('should set a nested property using array path', () => {
      const newObj = set(originalObject, ['b', 'd', 'e'], 300);
      expect((newObj as any).b.d.e).toBe(300);
      expect(originalObject.b.d.e).toBe(3);
      expect((newObj as any).b.d).not.toBe(originalObject.b.d);
      expect((newObj as any).b).not.toBe(originalObject.b);
    });

    it('should set an array element using dot notation', () => {
      const newObj = set(originalObject, 'f.1', 500);
      expect((newObj as any).f[1]).toBe(500);
      expect(originalObject.f[1]).toBe(5);
      expect((newObj as any).f).not.toBe(originalObject.f);
    });

    it('should set an array element in nested array', () => {
      const newObj = set(originalObject, 'f.2.0.h', 600);
      expect(((newObj as any).f[2] as any)[0].h).toBe(600);
      expect((originalObject.f[2] as any)[0].h).toBe(6);
      expect(((newObj as any).f[2] as any)[0]).not.toBe((originalObject.f[2] as any)[0]);
      expect((newObj as any).f[2]).not.toBe(originalObject.f[2]);
    });

    it('should create missing top-level path by default', () => {
      const obj = {};
      const newObj = set(obj, 'x', 1);
      expect(newObj).toEqual({ x: 1 });
      expect(newObj).not.toBe(obj);
    });

    it('should create missing nested path by default', () => {
      const obj = {};
      const newObj = set(obj, 'x.y.z', 123);
      expect(newObj).toEqual({ x: { y: { z: 123 } } });
      expect((newObj as any).x).not.toBe((obj as any).x);
      expect((newObj as any).x.y).not.toBe(((obj as any).x as any)?.y);
    });

    it('should create missing array path by default', () => {
      const obj = { arr: [] };
      const newObj = set(obj, 'arr.0.test', 'hello');
      expect(newObj).toEqual({ arr: [{ test: 'hello' }] });
      expect((newObj as any).arr).not.toBe(obj.arr);
    });

    it('should not create missing path if createMissing is false', () => {
      const obj = {};
      const newObj = set(obj, 'x.y.z', 123, { createMissing: false });
      expect(newObj).toEqual({});
      expect(newObj).toBe(obj);
    });

    it('should not create missing intermediate object if createMissing is false', () => {
      const obj = { a: 1 };
      const newObj = set(obj, 'b.c', 123, { createMissing: false });
      expect(newObj).toEqual({ a: 1 });
      expect(newObj).toBe(obj);
    });

    it('should handle setting a property on null/undefined intermediate path without creating if createMissing is false', () => {
      const obj = { a: null };
      const newObj = set(obj, 'a.b', 123, { createMissing: false });
      expect(newObj).toEqual({ a: null });
      expect(newObj).toBe(obj);

      const obj2 = { a: undefined };
      const newObj2 = set(obj2, 'a.b', 123, { createMissing: false });
      expect(newObj2).toEqual({ a: undefined });
      expect(newObj2).toBe(obj2);
    });

    it('should replace a primitive value with an object/array if needed for path when createMissing is true', () => {
      const obj = { a: 1 };
      const newObj = set(obj, 'a.b.c', 123);
      expect(newObj).toEqual({ a: { b: { c: 123 } } });
      expect(originalObject.a).toBe(1);
    });

    it('should return original object if path is empty', () => {
      const newObj = set(originalObject, '', 123);
      expect(newObj).toBe(originalObject);
      expect(newObj).toEqual(originalObject);
    });

    it('should handle null/undefined as root object (immutable)', () => {
      const newObj = set(null, 'a.b', 123);
      expect(newObj).toEqual({ a: { b: 123 } });

      const newObj2 = set(undefined, 'x', 'y');
      expect(newObj2).toEqual({ x: 'y' });
    });

    it('should handle primitive as root object (immutable)', () => {
      const newObj = set(123, 'a', 'b');
      expect(newObj).toEqual({ a: 'b' });

      const newObj2 = set('test', 'a.0', 1);
      expect(newObj2).toEqual({ a: [1] });
    });

    it('should correctly handle paths with numeric keys that are strings', () => {
      const obj = { '1': { '2': 3 } };
      const newObj = set(obj, '1.2', 4);
      expect(newObj).toEqual({ '1': { '2': 4 } });
      expect(obj['1']['2']).toBe(3);
    });

    it('should correctly handle paths with special characters if they are part of the key', () => {
      const obj = { 'key-with-dash': { 'another key': 'value' } };
      const newObj = set(obj, 'key-with-dash.another key', 'new value');
      expect(newObj).toEqual({ 'key-with-dash': { 'another key': 'new value' } });
      expect(obj['key-with-dash']['another key']).toBe('value');
    });

    it('should set an existing undefined value', () => {
      const obj = { a: undefined };
      const newObj = set(obj, 'a', 123);
      expect(newObj).toEqual({ a: 123 });
      expect(obj.a).toBeUndefined();
    });

    it('should set an existing null value', () => {
      const obj = { a: null };
      const newObj = set(obj, 'a', 123);
      expect(newObj).toEqual({ a: 123 });
      expect(obj.a).toBeNull();
    });
  });

  describe('mutable (mutate: true)', () => {
    it('should mutate the original object for a top-level property', () => {
      const obj = { a: 1 };
      const result = set(obj, 'a', 100, { mutate: true });
      expect(obj.a).toBe(100);
      expect(result).toBe(obj);
    });

    it('should mutate the original object for a nested property', () => {
      const obj = { b: { c: 2 } };
      const result = set(obj, 'b.c', 200, { mutate: true });
      expect(obj.b.c).toBe(200);
      expect(result).toBe(obj);
    });

    it('should create missing nested path if createMissing is true (mutable)', () => {
      const obj: Record<string, any> = {};
      const result = set(obj, 'x.y.z', 123, { mutate: true, createMissing: true });
      expect(obj).toEqual({ x: { y: { z: 123 } } });
      expect(result).toBe(obj);
    });

    it('should not create missing path if createMissing is false (mutable)', () => {
      const obj: Record<string, any> = { a: 1 };
      const result = set(obj, 'b.c', 123, { mutate: true, createMissing: false });
      expect(obj).toEqual({ a: 1 });
      expect(result).toBe(obj);
    });

    it('should return original primitive if obj is primitive and mutate is true', () => {
      const num = 123;
      const result = set(num, 'a', 456, { mutate: true });
      expect(result).toBe(num);

      const str = 'hello';
      const result2 = set(str, 'b.c', 'world', { mutate: true });
      expect(result2).toBe(str);
    });

    it('should replace a primitive value with an object/array if needed for path when createMissing is true (mutable)', () => {
      const obj: Record<string, any> = { a: 1 };
      const result = set(obj, 'a.b.c', 123, { mutate: true });
      expect(obj).toEqual({ a: { b: { c: 123 } } });
      expect(result).toBe(obj);
    });

    it('should handle setting a property on null/undefined intermediate path and create if createMissing is true (mutable)', () => {
      const obj: Record<string, any> = { a: null };
      const result = set(obj, 'a.b', 123, { mutate: true, createMissing: true });
      expect(obj).toEqual({ a: { b: 123 } });
      expect(result).toBe(obj);

      const obj2: Record<string, any> = { a: undefined };
      const result2 = set(obj2, 'a.b', 123, { mutate: true, createMissing: true });
      expect(obj2).toEqual({ a: { b: 123 } });
      expect(result2).toBe(obj2);
    });

    it('should handle setting a property on null/undefined intermediate path without creating if createMissing is false (mutable)', () => {
      const obj: Record<string, any> = { a: null };
      const result = set(obj, 'a.b', 123, { mutate: true, createMissing: false });
      expect(obj).toEqual({ a: null });
      expect(result).toBe(obj);

      const obj2: Record<string, any> = { a: undefined };
      const result2 = set(obj2, 'a.b', 123, { mutate: true, createMissing: false });
      expect(obj2).toEqual({ a: undefined });
      expect(result2).toBe(obj2);
    });

    it('should set an existing undefined value (mutable)', () => {
      const obj = { a: undefined };
      const result = set(obj, 'a', 123, { mutate: true });
      expect(obj.a).toBe(123);
      expect(result).toBe(obj);
    });

    it('should set an existing null value (mutable)', () => {
      const obj = { a: null };
      const result = set(obj, 'a', 123, { mutate: true });
      expect(obj.a).toBe(123);
      expect(result).toBe(obj);
    });
  });
});
