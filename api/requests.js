// api/requests.js
// All inline comments are in English.

import { Alert } from 'react-native';
import API, { http, setOnUnauthorized, setToken } from './API';
import i18n from '../lan';

/**
 * Global logout handler (UI layer should set it via setLogoutHandler()).
 * We also bind it to API's 401 hook so that token reset → UI logout.
 */
let logoutHandler = () => {};
export function setLogoutHandler(fn) {
  logoutHandler = typeof fn === 'function' ? fn : () => {};
  setOnUnauthorized(async () => {
    try { await setToken(null); } catch {}
    await logoutHandler();
  });
}

/**
 * sendRequest:
 * - Legacy mode (/index.php): accepts body with { action, ...payload } or without action (back-compat).
 * - REST mode (/api): REQUIRES "action" (path). We DO NOT send to '/' anymore.
 *
 * Signature kept for backward compatibility:
 *   sendRequest(
 *     data,
 *     successCallback = () => {},
 *     failureCallback = () => {},
 *     finallyCallback = () => {},
 *     ignore = false,
 *     _loading = true,         // kept but not used here (UI handles its own spinners)
 *     _ignoreLoading = false   // kept but not used
 *   )
 */
export function sendRequest(
    data,
    successCallback = () => {},
    failureCallback = () => {},
    finallyCallback = () => {},
    ignore = false,
    _loading = true,
    _ignoreLoading = false
) {
  const isLegacy = /\/index\.php$/.test(API.endPoint);

  let promise;

  // Has explicit "action" → use action + payload
  if (data && typeof data === 'object' && Object.prototype.hasOwnProperty.call(data, 'action')) {
    const { action, ...payload } = data || {};

    if (isLegacy) {
      // Legacy: POST /index.php with { action, ...payload }
      promise = http.post('/index.php', { action, ...payload }, { headers: { mobile: true } });
    } else {
      // REST: POST /<action> with payload (ensure leading slash, no empty action)
      const safe = String(action || '').replace(/^\/+/, '');
      if (!safe) {
        const err = new Error('REST call requires non-empty "action"');
        if (__DEV__) {
          // eslint-disable-next-line no-console
          console.warn('[REST ACTION MISSING]', {
            data,
            stack: (new Error()).stack?.split('\n').slice(0, 6).join('\n')
          });
        }
        promise = Promise.reject(err);
      } else {
        promise = http.post(`/${safe}`, payload, { headers: { mobile: true } });
      }
    }
  } else {
    // No "action" provided
    if (isLegacy) {
      // Legacy back-compat: POST /index.php with given data as-is
      promise = http.post('/index.php', data, { headers: { mobile: true } });
    } else {
      // REST: do not fallback to "/" (this was the 404 root cause)
      const err = new Error('REST call without "action" is not allowed');
      if (__DEV__) {
        // eslint-disable-next-line no-console
        console.warn('[REST NO ACTION]', {
          data,
          stack: (new Error()).stack?.split('\n').slice(0, 6).join('\n')
        });
      }
      promise = Promise.reject(err);
    }
  }

  // Standardized response handling (kept from your previous logic)
  return promise
      .then((response) => {
        const res = response?.data ?? {};

        // textual invalid token from backend (in addition to HTTP 401 case)
        if (res?.message === 'invalid user token') {
          return logoutHandler();
        }

        if (res.rc !== API.succesCode) {
          if (ignore) return successCallback(res);
          if (res.rc === API.prevelageCode) {
            throw res ?? i18n.t('error.somethingWentWrong');
          }
          Alert.alert(res?.message ?? i18n.t('error.somethingWentWrong'));
          throw res?.message ?? i18n.t('error.somethingWentWrong');
        }

        // success
        successCallback(res);
        return res;
      })
      .catch((error) => {
        // HTTP 401 → our API interceptor already cleared the token; ensure UI logout
        if (error?.response?.status === 401 || error === 'invalid user token') {
          return logoutHandler();
        }

        // For our guard errors, surface a concise alert in dev to fix callers fast
        if (__DEV__ && /REST call (requires|without) "action"/i.test(String(error?.message || ''))) {
          // eslint-disable-next-line no-console
          console.warn('[REST ACTION ERROR]', error?.message);
        }

        failureCallback(error);
        throw error;
      })
      .finally(() => {
        finallyCallback();
      });
}
