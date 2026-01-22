import { isNumber } from '@se-oss/is';
import { describe, expect, expectTypeOf, it } from 'vitest';

import { omitBy } from './omitBy';

describe('omitBy', () => {
  const testObject = {
    a: 1,
    b: 2,
    c: 3,
    d: undefined,
    e: null,
    f: { nested: 'value' },
    g: [1, 2, 3],
  };

  it('should omit properties based on a predicate function', () => {
    const result = omitBy(testObject, (value) => isNumber(value) && value % 2 === 0);
    expect(result).toEqual({
      a: 1,
      c: 3,
      d: undefined,
      e: null,
      f: { nested: 'value' },
      g: [1, 2, 3],
    });
    expect(result).not.toBe(testObject);
  });

  it('should omit properties with undefined values if predicate matches', () => {
    const result = omitBy(testObject, (value) => value === undefined);
    expect(result).toEqual({
      a: 1,
      b: 2,
      c: 3,
      e: null,
      f: { nested: 'value' },
      g: [1, 2, 3],
    });
  });

  it('should not omit properties with null values if predicate does not match', () => {
    const result = omitBy(testObject, (value) => value === undefined);
    expect(result).toEqual({
      a: 1,
      b: 2,
      c: 3,
      e: null,
      f: { nested: 'value' },
      g: [1, 2, 3],
    });
  });

  it('should return an empty object if all properties are omitted', () => {
    const result = omitBy(testObject, () => true);
    expect(result).toEqual({});
  });

  it('should return a clone if no properties are omitted', () => {
    const result = omitBy(testObject, () => false);
    expect(result).toEqual(testObject);
    expect(result).not.toBe(testObject);
  });

  it('should handle an empty source object', () => {
    const emptyObj = {};
    const result = omitBy(emptyObj, () => true);
    expect(result).toEqual({});
  });

  it('should only omit own enumerable properties based on predicate', () => {
    const proto = { inherited: 'value' };
    const objWithProto = Object.create(proto);
    objWithProto.ownEnumerable = 'ownValue';
    objWithProto.anotherOwn = 1;

    Object.defineProperty(objWithProto, 'nonEnumerable', {
      value: 'secret',
      enumerable: false,
    });

    // Predicate to omit 'ownEnumerable'
    const result = omitBy(objWithProto, (_value, key) => key === 'ownEnumerable');

    // `omitBy` should only iterate over 'ownEnumerable' and 'anotherOwn'.
    // 'inherited' and 'nonEnumerable' are not enumerable own properties, so they should not be processed or included.
    expect(result).toEqual({ anotherOwn: 1 });
    expect('inherited' in result).toBe(false); // Inherited properties are not considered
    expect('nonEnumerable' in result).toBe(false); // Non-enumerable properties are not considered
    expect('ownEnumerable' in result).toBe(false); // This property was omitted by the predicate
    expect('anotherOwn' in result).toBe(true); // This property was kept
  });

  it('should work with different object types (e.g., arrays)', () => {
    const arr = [1, undefined, 3, 4, null];
    const result = omitBy(arr as any, (value, key) => value === undefined || key === '3');
    expect(result).toEqual({
      '0': 1,
      '2': 3,
      '4': null,
    });
  });

  it('should not mutate the original object', () => {
    const original = { a: 1, b: 2 };
    const cloned = { ...original };
    omitBy(original, () => true);
    expect(original).toEqual(cloned);
  });

  it('should handle symbol keys', () => {
    const sym1 = Symbol('test1');
    const sym2 = Symbol('test2');
    const obj = { a: 1, [sym1]: 'symbol_value1', [sym2]: 'symbol_value2' };
    const result = omitBy(obj, (_value, key) => key === 'a' || key === sym1);
    expect(result).toEqual({ [sym2]: 'symbol_value2' });
  });

  it('should return an empty object for primitive input', () => {
    // @ts-expect-error: Intentionally testing invalid input
    expect(omitBy(123, () => true)).toEqual({});
    // @ts-expect-error: Intentionally testing invalid input
    expect(omitBy('string', () => false)).toEqual({});
    // @ts-expect-error: Intentionally testing invalid input
    expect(omitBy(null, () => true)).toEqual({});
    // @ts-expect-error: Intentionally testing invalid input
    expect(omitBy(undefined, () => false)).toEqual({});
  });

  // Type tests
  it('should have correct return type for a simple object', () => {
    const obj = { a: 1, b: 'hello' };
    expectTypeOf(omitBy(obj, (value) => isNumber(value))).toEqualTypeOf<Partial<typeof obj>>();
  });

  it('should have correct return type for an empty object', () => {
    const obj = {};
    expectTypeOf(omitBy(obj, () => true)).toEqualTypeOf<Partial<typeof obj>>();
  });

  it('should infer key and value types correctly in predicate', () => {
    const obj = { name: 'Alice', age: 30, active: true };
    omitBy(obj, (value, key) => {
      expectTypeOf(key).toEqualTypeOf<'name' | 'age' | 'active'>();
      expectTypeOf(value).toEqualTypeOf<string | number | boolean>();
      return false;
    });
  });
});
