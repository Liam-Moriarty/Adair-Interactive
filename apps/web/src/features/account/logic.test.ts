import { describe, expect, it } from 'vitest';
import {
  checkPhoto,
  initials,
  passwordRules,
  validateDetails,
  validatePassword,
} from './logic';

const DETAILS = {
  firstName: 'Robin',
  lastName: 'Hale',
  phone: '',
  username: 'robin.hale',
};

describe('initials', () => {
  it('takes the first letter of each name', () => {
    expect(initials({ firstName: 'robin', lastName: 'Hale' })).toBe('RH');
  });
});

describe('validateDetails', () => {
  it('accepts details without a contact number', () => {
    expect(validateDetails(DETAILS, [])).toEqual({});
  });

  it('asks for the names and username', () => {
    expect(
      validateDetails(
        { firstName: ' ', lastName: '', phone: '', username: ' ' },
        []
      )
    ).toEqual({
      firstName: 'Enter your first name.',
      lastName: 'Enter your last name.',
      username: 'Enter a username.',
    });
  });

  it('refuses a username a manager has, whatever its case', () => {
    expect(validateDetails(DETAILS, ['Robin.Hale ']).username).toBe(
      'Someone else has this username.'
    );
  });
});

describe('passwords', () => {
  const met = (p: string) => passwordRules(p).map((r) => r.met);

  it('ticks each rule on its own', () => {
    expect(met('')).toEqual([false, false, false, false]);
    expect(met('abcdefghijkl')).toEqual([true, true, false, false]);
    expect(met('A1')).toEqual([false, false, true, true]);
    expect(met('Abcdefghijk1')).toEqual([true, true, true, true]);
  });

  it('accepts a good change', () => {
    expect(
      validatePassword({
        current: 'old',
        next: 'Abcdefghijk1',
        confirm: 'Abcdefghijk1',
      })
    ).toEqual({});
  });

  it('says what is wrong with each field', () => {
    expect(validatePassword({ current: '', next: 'abc', confirm: '' })).toEqual(
      {
        current: 'Enter your current password.',
        next: 'Meet every rule below.',
        confirm: 'Type the new password again.',
      }
    );
    expect(
      validatePassword({
        current: 'Abcdefghijk1',
        next: 'Abcdefghijk1',
        confirm: 'Abcdefghijk2',
      })
    ).toEqual({
      next: 'Choose one that is different from your current password.',
      confirm: 'This does not match the new password.',
    });
  });
});

describe('checkPhoto', () => {
  it('takes JPG, PNG and WebP up to 5 MB', () => {
    const max = 5 * 1024 * 1024;
    expect(checkPhoto({ type: 'image/png', size: max })).toBeNull();
    expect(checkPhoto({ type: 'image/png', size: max + 1 })).toBe(
      'That photo is larger than 5 MB. Choose a smaller one.'
    );
    expect(checkPhoto({ type: 'image/svg+xml', size: 10 })).toBe(
      'Choose a JPG, PNG or WebP photo.'
    );
  });
});
