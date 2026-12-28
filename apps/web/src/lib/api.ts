export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:4000";

let accessToken: string | null = null;
const tokenListeners = new Set<() => void>();
const sessionExpiredListeners = new Set<() => void>();
let refreshInFlight: Promise<{ user: UserInfo; accessToken: string } | null> | null = null;
// The API allows Chromium up to 30 seconds to render a PDF.
const EXPORT_REQUEST_TIMEOUT_MS = 60_000;

export function setAccessToken(token: string | null): void {
  accessToken = token;
  for (const l of tokenListeners) l();
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function onTokenChange(listener: () => void): () => void {
  tokenListeners.add(listener);
  return () => tokenListeners.delete(listener);
}

export function onSessionExpired(listener: () => void): () => void {
  sessionExpiredListeners.add(listener);
  return () => sessionExpiredListeners.delete(listener);
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: { code: string; message: string };
}

async function fetchResponse(
  path: string,
  init: RequestInit,
  token: string | null,
  timeoutMs = 15_000,
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (typeof init.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(`${API_URL}${path}`, {
      ...init,
      headers,
      credentials: "include",
      signal: controller.signal,
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new ApiError(
        408,
        "TIMEOUT",
        `Koneksi ke server timeout (melebihi ${Math.ceil(timeoutMs / 1000)} detik).`,
      );
    }
    throw new ApiError(0, "NETWORK_ERROR", "Gagal terhubung ke API server (pastikan backend aktif di port 4000).");
  } finally {
    clearTimeout(timer);
  }
}

async function readEnvelope<T>(res: Response): Promise<ApiEnvelope<T> | null> {
  return (await res.json().catch(() => null)) as ApiEnvelope<T> | null;
}

function responseError(
  res: Response,
  json: ApiEnvelope<unknown> | null,
  fallbackCode = "NETWORK_ERROR",
): ApiError {
  return new ApiError(
    res.status,
    json?.error?.code ?? fallbackCode,
    json?.error?.message ?? "Gagal terhubung ke server",
  );
}

function expireClientSession(): void {
  setAccessToken(null);
  for (const listener of sessionExpiredListeners) listener();
}

async function refreshSession(): Promise<{ user: UserInfo; accessToken: string } | null> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const res = await fetchResponse("/auth/refresh", { method: "POST" }, null);
      const json = await readEnvelope<{ user: UserInfo; accessToken: string }>(res);
      const refreshed = json?.data;

      if (!res.ok || !json?.ok || !refreshed?.user || !refreshed.accessToken) {
        if (res.status === 401) {
          expireClientSession();
          return null;
        }
        throw responseError(res, json, "REFRESH_FAILED");
      }

      setAccessToken(refreshed.accessToken);
      return refreshed;
    })().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

export async function api<T = unknown>(
  path: string,
  init: RequestInit = {},
  opts: { skipAuth?: boolean } = {},
): Promise<T> {
  let res = await fetchResponse(path, init, opts.skipAuth ? null : accessToken);
  if (res.status === 401 && !opts.skipAuth) {
    const refreshed = await refreshSession();
    if (refreshed) res = await fetchResponse(path, init, refreshed.accessToken);
  }
  const json = await readEnvelope<T>(res);
  if (!res.ok || !json?.ok) {
    throw responseError(res, json);
  }
  return json.data as T;
}

export interface UserInfo {
  id: string;
  name: string;
  email: string;
  username: string | null;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  role: string;
  createdAt: string;
}

export async function tryRefresh(): Promise<UserInfo | null> {
  try {
    const refreshed = await refreshSession();
    return refreshed?.user ?? null;
  } catch {
    setAccessToken(null);
    return null;
  }
}

export async function downloadBlob(path: string, body: unknown, fallbackName: string): Promise<void> {
  const init: RequestInit = {
    method: "POST",
    body: JSON.stringify(body),
  };
  let res = await fetchResponse(path, init, accessToken, EXPORT_REQUEST_TIMEOUT_MS);
  if (res.status === 401) {
    const refreshed = await refreshSession();
    if (refreshed) {
      res = await fetchResponse(path, init, refreshed.accessToken, EXPORT_REQUEST_TIMEOUT_MS);
    }
  }
  if (!res.ok) {
    const json = await readEnvelope<unknown>(res);
    throw responseError(res, json, "EXPORT_FAILED");
  }
  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition") ?? "";
  const match = disposition.match(/filename="?([^"]+)"?/);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = match?.[1] ?? fallbackName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
