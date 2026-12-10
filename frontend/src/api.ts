export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '');
export const TOKEN_KEY = 'terraledger_token';
export class ApiError extends Error { constructor(message: string, public status: number) { super(message); } }
export async function api<T>(path: string, options: RequestInit = {}, isPublic = false): Promise<T> {
  const headers = new Headers(options.headers);
  const token = localStorage.getItem(TOKEN_KEY);
  if (!isPublic && token) headers.set('Authorization', `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  let response: Response;
  try { response = await fetch(`${API_URL}${path}`, { ...options, headers }); }
  catch { throw new ApiError('Unable to reach the server. Check your connection and try again.', 0); }
  if (!response.ok) {
    if (response.status === 401 && !isPublic) { localStorage.removeItem(TOKEN_KEY); window.dispatchEvent(new Event('session-expired')); }
    let message = `Request failed (${response.status}).`;
    try { const data = await response.json(); if (typeof data.detail === 'string') message = data.detail; else if (data.detail) message = 'Please check the information you entered.'; } catch { /* response is not JSON */ }
    throw new ApiError(message, response.status);
  }
  return response.json() as Promise<T>;
}
export const post = <T>(path: string, body?: unknown) => api<T>(path, { method: 'POST', ...(body !== undefined ? {body: body instanceof FormData ? body : JSON.stringify(body)} : {}) });
export function pdfError(file: File | null): string | null { if (!file) return 'Choose a PDF file.'; if (!file.name.toLowerCase().endsWith('.pdf')) return 'Choose a PDF file.'; if (file.size > 20 * 1024 * 1024) return 'The file must be 20 MB or smaller.'; return null; }
