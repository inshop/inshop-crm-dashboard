import { describe, expect, it } from 'vitest';
import { routeRequests } from '../../scripts/checks/page-routes.mjs';

// The routes of a context answer each request the page makes: the stubbed icon and font addresses from the
// pinned packages, the target's own host passed on, and any other host refused and recorded.
const ORIGIN = 'http://admin.test:3101/';

// Routes one request of a method to an address, and gives back what the route did with it: each answer,
// and the text of each stylesheet answered with a body.
async function routed(url: string, method = 'GET') {
  let handler: ((route: object) => Promise<void>) | undefined;
  const context = {
    route: (_pattern: string, found: (route: object) => Promise<void>) => {
      handler = found;
      return Promise.resolve();
    },
  };
  const routes = await routeRequests(context, ORIGIN);
  const answers: string[] = [];
  const bodies: string[] = [];
  const route = {
    request: () => ({ url: () => url, method: () => method }),
    fulfill: ({ path, body }: { path?: string; body?: string }) => {
      answers.push(`fulfill ${path ?? 'body'}`);
      bodies.push(body ?? '');
      return Promise.resolve();
    },
    continue: () => {
      answers.push('continue');
      return Promise.resolve();
    },
    abort: () => {
      answers.push('abort');
      return Promise.resolve();
    },
  };
  await handler?.(route);
  return { answers, bodies, routes };
}

describe('the answers to the page requests of a context', () => {
  it('answers the icon font stylesheet from the pinned icon font package', async () => {
    const { answers } = await routed(
      'https://cdn.jsdelivr.net/npm/@mdi/font@latest/css/materialdesignicons.min.css',
    );
    expect(answers).toStrictEqual([
      expect.stringMatching(/@mdi\/font\/css\/materialdesignicons\.min\.css$/),
    ]);
  });

  it('answers an icon font file from the package folder of the fonts, with its version query', async () => {
    const { answers } = await routed(
      'https://cdn.jsdelivr.net/npm/@mdi/font@latest/fonts/materialdesignicons-webfont.woff2?v=5.9.55',
    );
    expect(answers).toStrictEqual([
      expect.stringMatching(/@mdi\/font\/fonts\/materialdesignicons-webfont\.woff2$/),
    ]);
  });

  it('answers the Roboto font files from the pinned Roboto package', async () => {
    const { answers } = await routed(
      'https://fonts.googleapis.com/files/roboto-latin-400-normal.woff2',
    );
    expect(answers).toStrictEqual([
      expect.stringMatching(/@fontsource\/roboto\/files\/roboto-latin-400-normal\.woff2$/),
    ]);
  });

  it('answers the Roboto stylesheet with the weights its address names, and no other', async () => {
    const { answers, bodies } = await routed(
      'https://fonts.googleapis.com/css?family=Roboto:100,300,400,500,700,900',
    );
    expect(answers).toStrictEqual(['fulfill body']);
    for (const weight of ['100', '300', '400', '500', '700', '900']) {
      expect(bodies[0]).toContain(`font-weight: ${weight};`);
    }
    expect(bodies[0]).not.toContain('font-weight: 600;');
  });

  it('answers the Roboto stylesheet of the regular weight when its address names no weight', async () => {
    const { bodies } = await routed('https://fonts.googleapis.com/css?family=Roboto');
    expect(bodies[0]).toContain('font-weight: 400;');
    expect(bodies[0]).not.toContain('font-weight: 500;');
  });

  it('passes a request to the target host on, with nothing refused', async () => {
    const { answers, routes } = await routed('http://admin.test:3101/dashboard');
    expect(answers).toStrictEqual(['continue']);
    expect(routes.refused()).toStrictEqual([]);
  });

  it('refuses a request to another host and names it with its full address and status 0', async () => {
    const { answers, routes } = await routed('https://example.org/track?id=7', 'POST');
    expect(answers).toStrictEqual(['abort']);
    expect(routes.refused()).toStrictEqual([
      { method: 'POST', path: 'https://example.org/track?id=7', status: 0 },
    ]);
  });
});
