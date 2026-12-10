import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError, pdfError, TOKEN_KEY } from './api';

describe('upload validation', () => {
  it('requires a PDF and accepts a valid file', () => {
    expect(pdfError(null)).toBeTruthy();
    expect(pdfError({name:'note.txt',size:1} as File)).toBeTruthy();
    expect(pdfError({name:'deed.pdf',size:1} as File)).toBeNull();
  });
  it('rejects files over 20 MB', () => {
    expect(pdfError({name:'large.pdf',size:20*1024*1024+1} as File)).toMatch(/20 MB/);
  });
});

describe('API client', () => {
  const storage = new Map<string,string>();
  vi.stubGlobal('localStorage', {getItem:(key:string)=>storage.get(key) ?? null, removeItem:(key:string)=>storage.delete(key)});
  const dispatchEvent = vi.fn();
  vi.stubGlobal('window', {dispatchEvent});
  afterEach(() => { storage.clear(); vi.restoreAllMocks(); dispatchEvent.mockClear(); });
  it('sends the bearer token for protected requests and omits it for public requests', async () => {
    storage.set(TOKEN_KEY,'secret');
    const fetchMock=vi.fn().mockImplementation(async () => new Response('{}', {status:200}));
    vi.stubGlobal('fetch',fetchMock);
    await api('/api/cases');
    expect((fetchMock.mock.calls[0][1].headers as Headers).get('Authorization')).toBe('Bearer secret');
    await api('/api/public/verify/token',{},true);
    expect((fetchMock.mock.calls[1][1].headers as Headers).has('Authorization')).toBe(false);
  });
  it('clears an expired session on a protected 401', async () => {
    storage.set(TOKEN_KEY,'expired');
    vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify({detail:'Expired'}),{status:401})));
    await expect(api('/api/cases')).rejects.toThrow('Expired');
    expect(storage.has(TOKEN_KEY)).toBe(false);
    expect(dispatchEvent).toHaveBeenCalledOnce();
  });
  it('exposes server status and reports connection errors', async () => {
    vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response('{}',{status:410})));
    await expect(api('/api/public/verify/token',{},true)).rejects.toMatchObject({status:410});
    vi.stubGlobal('fetch',vi.fn().mockRejectedValue(new Error('offline')));
    await expect(api('/api/cases')).rejects.toBeInstanceOf(ApiError);
  });
});
