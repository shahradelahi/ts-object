import { describe, expect, it } from 'vitest';

import { omit } from './omit';

describe('omit', () => {
  const testObject = {
    a: 1,
    b: 'hello',
    c: true,
    d: undefined,
    e: null,
    f: { nested: 'value' },
    g: [1, 2, 3],
  };

  it('should omit specified top-level properties', () => {
    const result = omit(testObject, ['a', 'b']);
    expect(result).toEqual({
      c: true,
      d: undefined,
      e: null,
      f: { nested: 'value' },
      g: [1, 2, 3],
    });
    expect(result).not.toBe(testObject);
  });

  it('should omit properties that have undefined values', () => {
    const result = omit(testObject, ['d']);
    expect(result).toEqual({
      a: 1,
      b: 'hello',
      c: true,
      e: null,
      f: { nested: 'value' },
      g: [1, 2, 3],
    });
  });

  it('should omit properties that have null values', () => {
    const result = omit(testObject, ['e']);
    expect(result).toEqual({
      a: 1,
      b: 'hello',
      c: true,
      d: undefined,
      f: { nested: 'value' },
      g: [1, 2, 3],
    });
  });

  it('should return the original object if no keys are specified', () => {
    const result = omit(testObject, []);
    expect(result).toEqual(testObject);
    expect(result).not.toBe(testObject);
  });

  it('should omit only existing keys, ignoring non-existent ones', () => {
    const result = omit(testObject, ['a', 'x', 'y'] as any[]);
    expect(result).toEqual({
      b: 'hello',
      c: true,
      d: undefined,
      e: null,
      f: { nested: 'value' },
      g: [1, 2, 3],
    });
  });

  it('should only omit own enumerable properties', () => {
    const proto = { inherited: 'value' };
    const obj = Object.create(proto);
    obj.own = 'ownValue';
    obj.a = 1;

    Object.defineProperty(obj, 'nonEnumerable', {
      value: 'secret',
      enumerable: false,
    });

    const result = omit(obj, ['own', 'inherited', 'nonEnumerable'] as any[]);
    expect(result).toEqual({ a: 1 });
    expect('inherited' in result).toBe(false);
    expect('nonEnumerable' in result).toBe(false);
  });

  it('should handle an empty source object', () => {
    const emptyObj = {};
    const result = omit(emptyObj, ['a', 'b'] as (keyof typeof emptyObj)[]);
    expect(result).toEqual({});
  });

  it('should omit properties from non-plain objects that are enumerable', () => {
    class MyClass {
      a = 1;
      b = 2;
    }
    const instance = new MyClass();
    const result = omit(instance, ['a']);
    expect(result).toEqual({ b: 2 });

    const arr = [1, 2, 3];
    const resultArray = omit(arr as any, ['1']);
    expect(resultArray).toEqual({ '0': 1, '2': 3 });

    const date = new Date();
    const resultDate = omit(date as any, ['getFullYear']);
    expect(resultDate).toEqual({});
  });

  it('should not omit non-enumerable properties that are not in the keys list', () => {
    const obj = { a: 1 };
    Object.defineProperty(obj, 'b', { value: 2, enumerable: false });
    const result = omit(obj, ['c'] as any[]); // 'c' is non-existent
    expect(result).toEqual({ a: 1 });
    expect('b' in result).toBe(false);
  });

  it('should not mutate the original object', () => {
    const original = { a: 1, b: 2 };
    const cloned = { ...original };
    omit(original, ['a']);
    expect(original).toEqual(cloned);
  });

  it('should handle symbol keys (Object.prototype.hasOwnProperty.call handles symbols)', () => {
    const sym1 = Symbol('test1');
    const sym2 = Symbol('test2');
    const obj = { a: 1, [sym1]: 'symbol_value1', [sym2]: 'symbol_value2' };
    const result = omit(obj, ['a', sym1]);
    expect(result).toEqual({ [sym2]: 'symbol_value2' });
  });
});
