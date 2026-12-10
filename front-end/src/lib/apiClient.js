// The only file that talks to the server.
// - Adds the access token when logged in.
// - After a 401, refreshes the session once and repeats the request.
// - Requests that fail at the same time share one refresh.
// - Turns error responses into an ApiError with code, message, and fields.

let accessToken = null;
let onSessionEnded = null;
let refreshing = null;

export class ApiError extends Error {
  constructor(status, { code, message, fields } = {}) {
    super(message || 'Something went wrong. Please try again.');
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export function setAccessToken(token) {
  accessToken = token;
}

export function setSessionEndedHandler(fn) {
  onSessionEnded = fn;
}

const OFFLINE = {
  code: 'NETWORK_ERROR',
  message: 'Cannot reach the BearCharts server. Make sure it is running, then try again.',
};

async function send(path, { method = 'GET', body, auth = true, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;
  try {
    return await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'include',
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(0, OFFLINE);
  }
}

async function parse(res) {
  if (res.status === 204) return null;
  let data = null;
  try {
    data = await res.json();
  } catch {
    // The dev proxy answers with an empty 5xx when the server is down.
  }
  if (res.ok) return data;
  if (data?.error) throw new ApiError(res.status, data.error);
  throw new ApiError(res.status, res.status >= 500 ? OFFLINE : { code: `HTTP_${res.status}` });
}

// Uses the HttpOnly refresh cookie to get a new access token.
export function refreshSession() {
  refreshing ??= send('/auth/refresh', { method: 'POST', auth: false })
    .then(parse)
    .then((data) => {
      setAccessToken(data.accessToken);
      return data;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

// Sends a request and refreshes the session once after a 401. Returns the
// raw Response, for streams; api() below parses JSON.
export async function apiRaw(path, options = {}) {
  let res = await send(path, options);
  if (res.status === 401 && options.auth !== false && accessToken) {
    try {
      await refreshSession();
    } catch {
      setAccessToken(null);
      onSessionEnded?.();
      throw new ApiError(401, { code: 'UNAUTHORIZED', message: 'Your session has ended. Please log in again.' });
    }
    res = await send(path, options);
  }
  return res;
}

export async function api(path, options = {}) {
  return parse(await apiRaw(path, options));
}

// Throws an ApiError for an error response, like api() does.
export const throwIfError = async (res) => {
  if (!res.ok) await parse(res);
  return res;
};
