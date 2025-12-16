import { describe, expect, it } from 'vitest';

import { isPlainObject } from './isPlainObject';

describe('isPlainObject', () => {
  it('should return true for a plain object literal', () => {
    expect(isPlainObject({})).toBe(true);
  });

  it('should return true for an object created with new Object()', () => {
    expect(isPlainObject(new Object())).toBe(true);
  });

  it('should return true for an object created with Object.create(null)', () => {
    expect(isPlainObject(Object.create(null))).toBe(true);
  });

  it('should return false for an array', () => {
    expect(isPlainObject([])).toBe(false);
    expect(isPlainObject([1, 2, 3])).toBe(false);
  });

  it('should return false for a function', () => {
    expect(isPlainObject(() => {})).toBe(false);
    expect(isPlainObject(function () {})).toBe(false);
  });

  it('should return false for a Date object', () => {
    expect(isPlainObject(new Date())).toBe(false);
  });

  it('should return false for a RegExp object', () => {
    expect(isPlainObject(/a/)).toBe(false);
    expect(isPlainObject(new RegExp('a'))).toBe(false);
  });

  it('should return false for a class instance', () => {
    class MyClass {
      a = 1;
    }
    expect(isPlainObject(new MyClass())).toBe(false);
  });

  it('should return false for a primitive string', () => {
    expect(isPlainObject('hello')).toBe(false);
  });

  it('should return false for a primitive number', () => {
    expect(isPlainObject(123)).toBe(false);
  });

  it('should return false for a primitive boolean', () => {
    expect(isPlainObject(true)).toBe(false);
  });

  it('should return false for null', () => {
    expect(isPlainObject(null)).toBe(false);
  });

  it('should return false for undefined', () => {
    expect(isPlainObject(undefined)).toBe(false);
  });

  it('should return false for a string object', () => {
    expect(isPlainObject(new String('hello'))).toBe(false);
  });

  it('should return false for a number object', () => {
    expect(isPlainObject(new Number(123))).toBe(false);
  });

  it('should return false for a boolean object', () => {
    expect(isPlainObject(new Boolean(true))).toBe(false);
  });

  it('should return false for an object with a custom prototype', () => {
    const customProto = {
      isCustom: true,
    };
    const obj = Object.create(customProto);
    expect(isPlainObject(obj)).toBe(false);
  });
});
