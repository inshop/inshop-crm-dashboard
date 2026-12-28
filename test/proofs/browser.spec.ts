import { describe, expect, it } from 'vitest';
import { pageAddress } from '../../scripts/checks/browser.mjs';

// The browser visitor opens each page at the admin's address plus the page's path. An address that
// ends in a slash must not give a doubled one: the front cannot read a path of "//" and answers 502.
describe('the browser visitor address of a page', () => {
  it('opens the sign-in page at an origin that ends in a slash, with no doubled slash', () => {
    expect(pageAddress('http://127.0.0.1:3100/', '/')).toBe('http://127.0.0.1:3100/');
  });

  it('opens another page the same way, whether or not the origin ends in a slash', () => {
    expect(pageAddress('http://127.0.0.1:3100/', '/calendar')).toBe(
      'http://127.0.0.1:3100/calendar',
    );
    expect(pageAddress('http://127.0.0.1:3100', '/calendar')).toBe(
      'http://127.0.0.1:3100/calendar',
    );
  });
});
