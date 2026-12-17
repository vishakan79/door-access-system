/**
 * The single HTTP client every feature uses.
 *
 * - Adds the JWT as "Authorization: Bearer ..." when the admin is signed in.
 * - Sends and parses JSON.
 * - Turns error responses (RFC 9457 problem JSON) into ApiError, with per-field messages
 *   so forms can highlight the exact input that failed.
 * - On 401 for a signed-in request, calls the handler registered by AuthProvider (signs out).
 */
import { env } from '@/utils/env'

export class ApiError extends Error {
  status
  title
  fieldErrors

  constructor(status, problem) {
    super(problem.detail ?? problem.title ?? `Request failed (${status})`)
    this.name = 'ApiError'
    this.status = status
    this.title = problem.title ?? 'Error'
    this.fieldErrors = problem.errors ?? {}
  }
}

const TOKEN_KEY = 'da.token'
let unauthorizedHandler = null

/** Token storage. localStorage can be blocked (private windows), so failures fall back to memory. */
let memoryToken = null
export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY) ?? memoryToken
    } catch {
      return memoryToken
    }
  },
  set(token) {
    memoryToken = token
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token)
      else localStorage.removeItem(TOKEN_KEY)
    } catch {
      /* memory only */
    }
  },
}

export function onUnauthorized(handler) {
  unauthorizedHandler = handler
}

/** Builds "?a=1&b=2", skipping empty values. */
export function toQuery(params) {
  if (!params) return ''
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') q.set(k, String(v))
  const s = q.toString()
  return s ? `?${s}` : ''
}

async function request(method, path, body, params) {
  const token = tokenStore.get()
  const url = `${env.apiBaseUrl}${path}${toQuery(params)}`
  const init = {
    method,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  }

  let res
  try {
    res = await fetch(url, init)
  } catch {
    throw new ApiError(0, {
      title: 'Network error',
      detail: 'Cannot reach the server. Check your connection and try again.',
    })
  }

  const text = await res.text()
  const data = text ? safeJson(text) : undefined
  if (!res.ok) {
    if (res.status === 401 && token && unauthorizedHandler) unauthorizedHandler()
    throw new ApiError(res.status, data ?? { detail: res.statusText })
  }
  return data
}

function safeJson(text) {
  try {
    return JSON.parse(text)
  } catch {
    return { detail: text }
  }
}

export const http = {
  get: (path, params) => request('GET', path, undefined, params),
  post: (path, body) => request('POST', path, body ?? {}),
  put: (path, body) => request('PUT', path, body),
  patch: (path, body) => request('PATCH', path, body),
}
