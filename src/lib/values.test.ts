import { describe, expectTypeOf, it } from 'vitest';

import { values } from './values';

describe('values', () => {
  it('should have correct type for a simple object', () => {
    const obj = { a: 1, b: 'hello', c: true };
    expectTypeOf(values(obj)).toEqualTypeOf<Array<number | string | boolean>>();
  });

  it('should have correct type for an object with numeric keys', () => {
    const obj = { 0: 'a', 1: 'b' };
    expectTypeOf(values(obj)).toEqualTypeOf<Array<string>>();
  });

  it('should have correct type for an empty object', () => {
    const obj = {};
    expectTypeOf(values(obj)).toEqualTypeOf<Array<never>>();
  });

  it('should correctly infer values of a class instance', () => {
    class MyClass {
      prop1 = 'value1';
      publicMethod() {
        return this.prop1;
      }
    }
    const instance = new MyClass();
    expectTypeOf(values(instance)).toEqualTypeOf<Array<string | (() => string)>>();
  });

  it('should correctly infer values when some properties are non-enumerable', () => {
    const obj = {
      a: 1,
      b: 2,
    };
    Object.defineProperty(obj, 'nonEnumerable', {
      value: 3,
      enumerable: false,
    });
    expectTypeOf(values(obj)).toEqualTypeOf<Array<number>>();
  });
});
