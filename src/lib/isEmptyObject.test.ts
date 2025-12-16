import { describe, expect, it } from 'vitest';

import { isEmptyObject } from './isEmptyObject';

describe('isEmptyObject', () => {
  it('should return true for an empty plain object', () => {
    expect(isEmptyObject({})).toBe(true);
  });

  it('should return false for a non-empty plain object', () => {
    expect(isEmptyObject({ a: 1 })).toBe(false);
    expect(isEmptyObject({ a: undefined })).toBe(false);
    expect(isEmptyObject({ a: null })).toBe(false);
  });

  it('should return false for an array', () => {
    expect(isEmptyObject([])).toBe(false);
    expect(isEmptyObject([1, 2])).toBe(false);
  });

  it('should return false for null and undefined', () => {
    expect(isEmptyObject(null)).toBe(false);
    expect(isEmptyObject(undefined)).toBe(false);
  });

  it('should return false for primitive values', () => {
    expect(isEmptyObject(123)).toBe(false);
    expect(isEmptyObject('string')).toBe(false);
    expect(isEmptyObject(true)).toBe(false);
    expect(isEmptyObject(Symbol('test'))).toBe(false);
    expect(isEmptyObject(0n)).toBe(false);
  });

  it('should return false for functions', () => {
    expect(isEmptyObject(() => {})).toBe(false);
  });

  it('should return false for Date objects', () => {
    expect(isEmptyObject(new Date())).toBe(false);
  });

  it('should return false for RegExp objects', () => {
    expect(isEmptyObject(/abc/)).toBe(false);
  });

  it('should return false for class instances', () => {
    class MyClass {}
    expect(isEmptyObject(new MyClass())).toBe(false);

    class MyClassWithProps {
      prop = 1;
    }
    expect(isEmptyObject(new MyClassWithProps())).toBe(false);
  });

  it('should return true for an object created with Object.create(null) that has no properties', () => {
    const obj = Object.create(null);
    expect(isEmptyObject(obj)).toBe(true);
  });

  it('should return false for an object created with Object.create(null) that has properties', () => {
    const obj = Object.create(null);
    obj.a = 1;
    expect(isEmptyObject(obj)).toBe(false);
  });

  it("should return false for an object with only inherited properties (as it's not a plain object)", () => {
    const proto = { inheritedProp: 1 };
    const obj = Object.create(proto);
    expect(isEmptyObject(obj)).toBe(false);
  });

  it('should return false for an object with inherited and own properties', () => {
    const proto = { inheritedProp: 1 };
    const obj = Object.create(proto);
    obj.ownProp = 2;
    expect(isEmptyObject(obj)).toBe(false);
  });

  it('should correctly handle objects with non-enumerable properties', () => {
    const obj = {};
    Object.defineProperty(obj, 'nonEnumerable', {
      value: 1,
      enumerable: false,
    });
    expect(isEmptyObject(obj)).toBe(true);
  });
});
