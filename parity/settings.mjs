// The one reader of the environment of the parity harness. The other harness files take their
// settings from here.
const TARGETS = ['legacy', 'new'];
// The old admin's published port in CI and on a plain checkout.
const PUBLISHED_ADMIN_URL = 'http://127.0.0.1:8081';
// The demo login of the old system's snapshot. The sign-in front and the smoke check both sign in with it.
export const DEMO = Object.freeze({ login: 'demo', password: 'demo' });
// The sign-in front of the screens (parity/legacy/front.mjs), which the screens' serve command starts.
// Its old admin and old API addresses are the compose network's unless the environment names others.
const FRONT_PORT = 3100;
// The forwarding listener beside the front, on the app's host: a recording in a run reaches the old admin
// through it, because the app's browser reaches the app on every port and no other host.
export const FORWARD_PORT = 3101;
const NETWORK_ADMIN_URL = 'http://legacy-admin:3000';
const NETWORK_API_URL = 'http://legacy-web';

// The target the suite runs against: PARITY_TARGET, else the area's marker, else legacy.
/**
 * @param {Partial<NodeJS.ProcessEnv>} [env]
 * @param {string} [marker] the target an area's marker file names
 * @returns {string}
 */
export function targetOf(env = process.env, marker) {
  const target = env.PARITY_TARGET || marker || 'legacy';
  if (!TARGETS.includes(target)) {
    throw new Error(`PARITY_TARGET must be legacy or new, not ${target}`);
  }
  return target;
}

// The address the target answers at. PARITY_URL overrides it. In a run SWARMLOOP_APP_URL is the
// sign-in front that the screens' serve command starts; in CI the legacy target is the old admin's
// published port. The new target has no service yet, so it takes its address from PARITY_URL only.
/**
 * @param {Partial<NodeJS.ProcessEnv>} [env]
 * @returns {string}
 */
export function baseUrl(env = process.env) {
  const target = targetOf(env);
  if (env.PARITY_URL) {
    return env.PARITY_URL;
  }
  if (target === 'new') {
    throw new Error('PARITY_TARGET=new needs PARITY_URL: the new dashboard has no service yet');
  }
  return env.SWARMLOOP_APP_URL || PUBLISHED_ADMIN_URL;
}

// The address a recording reaches the old admin at. PARITY_URL, then LEGACY_ADMIN_URL, take precedence.
// In a run SWARMLOOP_APP_URL is the sign-in front, which a recording never reaches: the recording reaches
// the forwarding listener beside it, on the app's host and FORWARD_PORT, which adds no session, so the old
// admin's own sign-in is what it sees. Outside a run it is the published port in CI, or the compose
// network. The new target needs PARITY_URL.
/**
 * @param {Partial<NodeJS.ProcessEnv>} [env]
 * @param {string} [marker]
 * @returns {string}
 */
export function recordingUrl(env = process.env, marker) {
  const target = targetOf(env, marker);
  if (env.PARITY_URL) {
    return env.PARITY_URL;
  }
  if (target === 'new') {
    throw new Error('PARITY_TARGET=new needs PARITY_URL: the new dashboard has no service yet');
  }
  if (env.LEGACY_ADMIN_URL) {
    return env.LEGACY_ADMIN_URL;
  }
  if (env.SWARMLOOP_APP_URL) {
    return forwardingUrl(env.SWARMLOOP_APP_URL);
  }
  return servicesUrl(env) === undefined ? PUBLISHED_ADMIN_URL : NETWORK_ADMIN_URL;
}

// The origin of the forwarding listener: the app's host with FORWARD_PORT in place of its port.
function forwardingUrl(appUrl) {
  const address = new URL(appUrl);
  address.port = String(FORWARD_PORT);
  return address.origin;
}

// The commit of the new target a report names, or unknown when the run gives none.
/**
 * @param {Partial<NodeJS.ProcessEnv>} [env]
 * @returns {string}
 */
export function newCommit(env = process.env) {
  return env.PARITY_COMMIT || 'unknown';
}

// The services call of a run, or undefined in CI, which has none.
/**
 * @param {Partial<NodeJS.ProcessEnv>} [env]
 * @returns {string | undefined}
 */
export function servicesUrl(env = process.env) {
  return env.SWARMLOOP_SERVICES_URL || undefined;
}

// The browser renderer of a run, or undefined where the browser check launches its own.
/**
 * @param {Partial<NodeJS.ProcessEnv>} [env]
 * @returns {string | undefined}
 */
export function cdpUrl(env = process.env) {
  return env.SWARMLOOP_CDP_URL || undefined;
}

// The browser a run launches when it has no renderer: the one the run image names in PARITY_BROWSER, or
// undefined for Playwright's own Chromium, as CI and a plain checkout use.
/**
 * @param {Partial<NodeJS.ProcessEnv>} [env]
 * @returns {string | undefined}
 */
export function browserPath(env = process.env) {
  return env.PARITY_BROWSER || undefined;
}

// The settings of the sign-in front and its forwarding listener: the old admin they proxy to, the old API
// the front signs in to, the demo login, and the two ports they listen on.
/**
 * @param {Partial<NodeJS.ProcessEnv>} [env]
 * @returns {{ upstream: string, api: string, username: string, password: string, port: number, forwardPort: number }}
 */
export function frontOf(env = process.env) {
  return {
    upstream: env.LEGACY_ADMIN_URL || NETWORK_ADMIN_URL,
    api: env.LEGACY_API_URL || NETWORK_API_URL,
    username: DEMO.login,
    password: DEMO.password,
    port: FRONT_PORT,
    forwardPort: FORWARD_PORT,
  };
}
