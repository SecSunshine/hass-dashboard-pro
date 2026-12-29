import { expect, it } from 'vitest';
import pkg from '../package.json';
import lock from '../package-lock.json';
import { VERSION } from './version';

it('keeps both dashboard engines and the lockfile on the package version', () => {
  expect([VERSION, lock.version, lock.packages[''].version]).toEqual(Array(3).fill(pkg.version));
});
