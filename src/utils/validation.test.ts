import { describe, expect, it } from 'vitest';
import { getPilgrimNameError } from './name';
import { isValidPhone } from './phone';

describe('isValidPhone', () => {
  it('accepts strictly 10 digits', () => {
    expect(isValidPhone('9847012345')).toBe(true);
    expect(isValidPhone('0123456789')).toBe(true);
  });

  it('rejects alphabets, special characters, spaces, and wrong lengths', () => {
    expect(isValidPhone('98470 12345')).toBe(false);
    expect(isValidPhone(' 9847012345')).toBe(false);
    expect(isValidPhone('9847012345 ')).toBe(false);
    expect(isValidPhone('+919847012345')).toBe(false);
    expect(isValidPhone('98470-12345')).toBe(false);
    expect(isValidPhone('98470abcde')).toBe(false);
    expect(isValidPhone('984701234')).toBe(false);
    expect(isValidPhone('98470123456')).toBe(false);
  });
});

describe('getPilgrimNameError', () => {
  it('accepts alphabets, dots, at most one space, and up to 20 letters', () => {
    expect(getPilgrimNameError('Anand')).toBeNull();
    expect(getPilgrimNameError('Anand Krishnan')).toBeNull();
    expect(getPilgrimNameError('R. Krishnan')).toBeNull();
    expect(getPilgrimNameError('A'.repeat(20))).toBeNull();
    expect(getPilgrimNameError('R. ' + 'A'.repeat(19))).toBeNull(); // 20 letters + dot + 1 space
  });

  it('rejects empty names, digits, special characters, multiple spaces, and >20 letters', () => {
    expect(getPilgrimNameError('')).toMatch(/enter the pilgrim name/i);
    expect(getPilgrimNameError('   ')).toMatch(/enter the pilgrim name/i);
    expect(getPilgrimNameError('A')).toMatch(/at least 2 letters/i);
    expect(getPilgrimNameError('.')).toMatch(/at least 2 letters/i);
    expect(getPilgrimNameError('Anand123')).toMatch(/only contain letters/i);
    expect(getPilgrimNameError('Anand-Nair')).toMatch(/only contain letters/i);
    expect(getPilgrimNameError('Anand@Nair')).toMatch(/only contain letters/i);
    expect(getPilgrimNameError('Anand  Nair')).toMatch(/at most one space/i);
    expect(getPilgrimNameError('Anand K Menon')).toMatch(/at most one space/i);
    expect(getPilgrimNameError('A'.repeat(21))).toMatch(/not exceed 20 letters/i);
  });
});
