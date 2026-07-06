import { backendApiUrl } from '../config/config';

const DEFAULT_REQUEST_TIMEOUT_MS = 10000;

export const serverInstance = (
  path,
  method = 'get',
  payload,
  token,
  timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
) => {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${sessionStorage.getItem('token')}`,
  };

  const resolvedTimeout =
    typeof timeoutMs === 'number' &&
    Number.isFinite(timeoutMs) &&
    timeoutMs > 0
      ? timeoutMs
      : DEFAULT_REQUEST_TIMEOUT_MS;

  return new Promise((resolve, reject) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), resolvedTimeout);

    const fetchOptions = {
      method,
      headers,
      signal: controller.signal,
    };
    if (payload) fetchOptions.body = JSON.stringify(payload);

    fetch(backendApiUrl + path, fetchOptions)
      .then(async (res) => {
        clearTimeout(timer);
        let text = '';
        try {
          text = await res.text();
        } catch (readErr) {
          reject(readErr);
          return;
        }
        if (!text || !text.trim()) {
          resolve({});
          return;
        }
        try {
          resolve(JSON.parse(text));
        } catch {
          reject(new Error('Unable to parse server response'));
        }
      })
      .catch((err) => {
        clearTimeout(timer);
        if (err?.name === 'AbortError') {
          reject(
            new Error(`Request timeout after ${resolvedTimeout / 1000} seconds`),
          );
          return;
        }
        reject(err);
      });
  });
};
