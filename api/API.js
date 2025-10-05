// api/API.js
// All inline comments are in English.

import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

/* ===========================
 * Base config (REST only; no legacy)
 * =========================== */

// Hard-coded Stage API. You can override it via app.config.ts later.
const STAGE_BASE = 'https://stage-api.hzrt.co.il/api';

// Normalize base URL by removing trailing slashes
const normalizeBase = (u) => String(u || '').replace(/\/+$/g, '');

// For now we stick to STAGE_BASE without .env or extra.API_URL
const BASE_URL = normalizeBase(STAGE_BASE);

/* ===========================
 * Token storage
 * =========================== */

const TOKEN_KEY = 'auth_token';

export async function setToken(token) {
  if (!token) return AsyncStorage.removeItem(TOKEN_KEY);
  return AsyncStorage.setItem(TOKEN_KEY, token);
}
export async function getToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}

/* ===========================
 * Unauthorized hook
 * =========================== */

let onUnauthorized = null;
/** Register a global unauthorized handler. */
export function setOnUnauthorized(fn) {
  onUnauthorized = typeof fn === 'function' ? fn : null;
}

/* ===========================
 * Axios instance & utils
 * =========================== */

export const http = axios.create({
  baseURL: BASE_URL,                 // e.g., https://stage-api.hzrt.co.il/api
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
});

// Avoid leaking full token in console
const mask = (s) => (s ? String(s).slice(0, 12) + '…' : s);

/* ===========================
 * Request interceptor with "empty-path" guard
 * =========================== */

http.interceptors.request.use(async (config) => {
  config.metadata = { start: Date.now() };

  // Guard: block requests that target only the base URL (no path)
  const rawUrl = String(config.url ?? '');
  const isAbsolute = /^https?:\/\//i.test(rawUrl);
  const absoluteUrl = isAbsolute ? rawUrl : `${config.baseURL || ''}${rawUrl}`;

  // Normalize for comparison (trim trailing slashes)
  const baseNoSlash = String(config.baseURL || '').replace(/\/+$/g, '');
  const absNoSlash  = absoluteUrl.replace(/\/+$/g, '');

  if (!rawUrl || rawUrl === '/' || absNoSlash === baseNoSlash) {
    const err = new Error(`HTTP ${String(config.method || 'GET').toUpperCase()}: empty or base-only URL`);
    if (__DEV__) {
      // eslint-disable-next-line no-console
      console.warn('[API EMPTY PATH BLOCKED]', {
        method: (config.method || 'GET').toUpperCase(),
        url: rawUrl,
        baseURL: config.baseURL,
        stack: err.stack?.split('\n').slice(0, 6).join('\n'),
      });
    }
    throw err; // stop bad request early
  }

  // Attach Bearer except for login endpoint
  const isLoginLike = /^\/login\/?$/.test(rawUrl);
  if (!isLoginLike) {
    const token = await getToken();
    if (token) {
      config.headers = {
        ...(config.headers || {}),
        Authorization: `Bearer ${token}`,
      };
    }
  }

  if (__DEV__) {
    const out = {
      method: (config.method || 'GET').toUpperCase(),
      url: (config.baseURL || '') + (config.url || ''),
      hasData: !!config.data,
      auth: config.headers?.Authorization ? mask(config.headers.Authorization) : undefined,
    };
    // eslint-disable-next-line no-console
    console.log('[HTTP ➡️]', out);
  }
  return config;
});

/* ===========================
 * Extra belt & suspenders: patch http.post for empty URL
 * =========================== */

const _post = http.post.bind(http);
http.post = (url, ...args) => {
  const u = String(url ?? '');
  const baseNoSlash = String(http.defaults.baseURL || '').replace(/\/+$/g, '');
  const abs        = /^https?:\/\//i.test(u) ? u : `${http.defaults.baseURL || ''}${u}`;
  const absNoSlash = abs.replace(/\/+$/g, '');

  if (!u || u === '/' || absNoSlash === baseNoSlash) {
    const err = new Error('http.post(): empty or base-only URL');
    if (__DEV__) {
      // eslint-disable-next-line no-console
      console.warn('[API EMPTY PATH: http.post]', {
        url: u,
        stack: err.stack?.split('\n').slice(0, 6).join('\n')
      });
    }
    throw err;
  }
  return _post(url, ...args);
};

/* ===========================
 * Response interceptor
 * =========================== */

http.interceptors.response.use(
    (res) => {
      if (__DEV__) {
        const ms = res?.config?.metadata?.start
            ? (Date.now() - res.config.metadata.start)
            : undefined;
        // eslint-disable-next-line no-console
        console.log('[HTTP ⬅️]', { status: res.status, url: res.config?.url, ms });
      }
      return res;
    },
    async (err) => {
      const cfg = err?.config;
      const status = err?.response?.status;
      const ms = cfg?.metadata?.start ? (Date.now() - cfg.metadata.start) : undefined;

      if (__DEV__) {
        // eslint-disable-next-line no-console
        console.log('[HTTP ⛔]', {
          status,
          url: (cfg?.baseURL || '') + (cfg?.url || ''),
          ms,
          data: err?.response?.data,
          message: err?.message,
        });
      }

      if (status === 401) {
        try { await setToken(null); } catch {}
        if (onUnauthorized) {
          try { await onUnauthorized(); } catch {}
        }
      }
      throw err;
    }
);

/* ===========================
 * Helpers (validated path)
 * =========================== */

const toPath = (url, method = 'GET') => {
  const raw = (url ?? '').toString().trim();
  if (!raw || raw === '/') {
    const msg = `HTTP ${method}: empty path passed to API helper`;
    if (__DEV__) {
      // eslint-disable-next-line no-console
      console.warn('[API PATH ERROR]', msg, { url });
    }
    throw new Error(msg);
  }
  return raw.startsWith('/') ? raw : `/${raw}`;
};

export async function getJson(url, params) {
  const { data } = await http.get(toPath(url, 'GET'), { params });
  return data;
}
export async function postJson(url, body) {
  const { data } = await http.post(toPath(url, 'POST'), body ?? {});
  return data;
}
export async function putJson(url, body) {
  const { data } = await http.put(toPath(url, 'PUT'), body ?? {});
  return data;
}
export async function delJson(url, body) {
  const { data } = await http.delete(toPath(url, 'DELETE'), { data: body });
  return data;
}
export async function postForm(url, formData) {
  const { data } = await http.post(toPath(url, 'POST FORM'), formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

/* ===========================
 * Auth (Symfony REST: POST /api/login)
 * =========================== */

export async function login({ email, password }) {
  const { data } = await http.post('/login', { email, password });
  if (data?.token) await setToken(data.token);
  return data;
}

export async function logout() {
  try { await http.post('/logout'); } catch {}
  await setToken(null);
  return true;
}

/* ===========================
 * Endpoints (all via POST /<action>)
 * =========================== */

// Versions & account
export const getAppVersion         = (payload = {}) => postJson('/get_app_version', payload);
export const forgotPassword        = (payload)       => postJson('/forgot_password', payload);
export const changePassword        = (payload)       => postJson('/change_password', payload);
export const getUserType           = (payload = {})  => postJson('/app_get_user_type', payload);

// Trips
export const getMyTrips            = (payload = {})  => postJson('/get_my_trips', payload);
export const addTrip               = (payload)       => postJson('/add_trip', payload);
export const updateTrip            = (payload)       => postJson('/update_trip', payload);
export const deleteTrip            = (payload)       => postJson('/delete_trip', payload);

// Invoices
export const addInvoice            = (payload)       => postJson('/add_invoice', payload);
export const validateInvoice       = (payload)       => postJson('/validate_invoice', payload);
export const getMyInvoices         = (payload = {})  => postJson('/app_get_my_invoices', payload);
export const getMyInvoice          = (payload)       => postJson('/app_get_my_invoice', payload);
export const updateInvoice         = (payload)       => postJson('/update_invoice', payload);
export const deleteInvoice         = (payload)       => postJson('/delete_invoice', payload);

// Invoice approval flows
export const invoiceApproval       = (payload)       => postJson('/app_invoice_approval', payload);
export const approveInvoices       = (payload)       => postJson('/app_approve_invoices', payload);
export const approveUsersInvoices  = (payload)       => postJson('/app_approve_employees_invoices', payload);
export const approveInvoice        = (payload)       => postJson('/app_approve_invoice', payload);
export const updateInvoiceStatus   = (payload)       => postJson('/app_update_invoice_status', payload);
export const markInvoicesAsPaid    = (payload)       => postJson('/app_change_invoices_status_to_paid', payload);
export const markInvoicesAsNotPaid = (payload)       => postJson('/app_change_invoices_status_to_unpaid', payload);
export const getEmployeeInvoices   = (payload = {})  => postJson('/app_get_employee_invoices', payload);
export const certifierGetInvoiceData = (payload)     => postJson('/app_certifier_get_invoice_data', payload);
export const certifierUpdateInvoice  = (payload)     => postJson('/app_certifier_update_invoice', payload);

// Entities & info
export const getEntities           = (payload = {})  => postJson('/get_entities', payload);
export const getInfo4AddInvoice    = (payload = {})  => postJson('/get_info_for_add_invoice', payload);

// Device & misc
export const updateDeviceInfo      = (payload)       => postJson('/update_device_info', payload);

// Countries & currency
export const getCountriesWithCode  = (payload = {})  => postJson('/get_countries_with_codes', payload);
export const getExchangeRate       = (payload = {})  => postJson('/app_get_exchange_rates', payload);

/* ===========================
 * Default export (metadata)
 * =========================== */

const API = {
  endPoint: `${BASE_URL}/`,            // kept for code that reads API.endPoint
  // legacy date constants kept for compatibility:
  succesCode: 0,
  successCode: 0,
  prevelageCode: 103,
  privilegeCode: 103,
  dateFormat: 'DD/MM/yyyy',
  apiDateFormat: 'yyyy-MM-DD',
  dateFormatForList: 'DD/MM/yyyy',

  // legacy request map kept (in case some places still read API.request.*)
  request: {
    login: 'login',
    getAppVersion: 'get_app_version',
    forgotPassword: 'forgot_password',
    changePassword: 'change_password',
    getInfo4AddInvoice: 'get_info_for_add_invoice',
    getMyTrips: 'get_my_trips',
    getCountriesWithCode: 'get_countries_with_codes',
    addTrip: 'add_trip',
    updateTrip: 'update_trip',
    deleteTrip: 'delete_trip',
    getExchangeRate: 'app_get_exchange_rates',
    addInvoice: 'add_invoice',
    validateInvoice: 'validate_invoice',
    getMyInvoices: 'get_my_invoices',
    getMyInvoice: 'app_get_my_invoice',
    updateInvoice: 'update_invoice',
    deleteInvoice: 'delete_invoice',
    updateDeviceInfo: 'update_device_info',
    logout: 'logout',
    invoiceApproval: 'app_invoice_approval',
    getEmployeeInvoices: 'app_get_employee_invoices',
    certifierGetInvoiceData: 'app_certifier_get_invoice_data',
    certifierUpdateInvoice: 'app_certifier_update_invoice',
    getUserType: 'app_get_user_type',
    getEntities: 'get_entities',
    approveInvoices: 'app_approve_invoices',
    approveUsersInvoices: 'app_approve_employees_invoices',
    markUsersInvoices: 'app_mark_invoices_as_paid',
    approveInvoice: 'app_approve_invoice',
    updateInvoiceStatus: 'app_update_invoice_status',
    markInvoicesAsPaid: 'app_change_invoices_status_to_paid',
    markInvoicesAsNotPaid: 'app_change_invoices_status_to_unpaid',
  },
};

export default API;
