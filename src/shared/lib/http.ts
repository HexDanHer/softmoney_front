export type TokenPair = {
  access: string;
  refresh: string;
};

export type Page<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export const API_PAGE_SIZE = 20;

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "https://softmoney-backend.onrender.com"
).replace(/\/$/, "");

const ACCESS_KEY = "softmoney_access_token";
const REFRESH_KEY = "softmoney_refresh_token";
export const AUTH_EXPIRED_EVENT = "softmoney:auth-expired";

export type ApiOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  skipAuth?: boolean;
};

export class ApiError extends Error {
  status: number;
  details: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function getToken(key: "access" | "refresh"): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(key === "access" ? ACCESS_KEY : REFRESH_KEY);
}

export function storeTokens(tokens: TokenPair) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACCESS_KEY, tokens.access);
  window.localStorage.setItem(REFRESH_KEY, tokens.refresh);
}

export function clearTokens() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACCESS_KEY);
  window.localStorage.removeItem(REFRESH_KEY);
}

function formatErrorDetails(details: unknown, status: number): string {
  if (!details) return `Error del servidor (${status}).`;
  if (typeof details === "string") return details;
  if (Array.isArray(details) && details.length > 0) {
    return String(details[0]);
  }
  if (typeof details === "object") {
    const record = details as Record<string, unknown>;
    if (typeof record.detail === "string") return record.detail;
    for (const [field, value] of Object.entries(record)) {
      if (Array.isArray(value) && value.length > 0) {
        return `${field}: ${String(value[0])}`;
      }
      if (typeof value === "string") {
        return `${field}: ${value}`;
      }
    }
  }
  return `No se pudo completar la solicitud (${status}).`;
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refresh = getToken("refresh");
  if (!refresh) return null;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await fetch(`${API_URL}/auth/refresh/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh }),
        });
        if (!response.ok) return null;
        const data = (await response.json()) as { access?: string; refresh?: string };
        if (!data.access) return null;
        storeTokens({
          access: data.access,
          refresh: data.refresh ?? refresh,
        });
        return data.access;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options: ApiOptions = {},
): Promise<T> {
  const { body, skipAuth = false, headers: customHeaders, ...rest } = options;
  const normalizedPath = path.startsWith("http")
    ? path
    : `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const makeFetch = async (token: string | null) => {
    const headers = new Headers(customHeaders);
    if (body !== undefined && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (!skipAuth && token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return fetch(normalizedPath, {
      ...rest,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  };

  let response: Response;
  try {
    response = await makeFetch(skipAuth ? null : getToken("access"));
  } catch {
    throw new ApiError(
      "No se pudo conectar con el servidor backend de SoftMoney (http://127.0.0.1:8000).",
      0,
    );
  }

  if (response.status === 401 && !skipAuth) {
    const newAccess = await refreshAccessToken();
    if (newAccess) {
      response = await makeFetch(newAccess);
    } else {
      clearTokens();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
      }
    }
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    throw new ApiError(formatErrorDetails(data, response.status), response.status, data);
  }

  return data as T;
}

export async function apiRequestAllPages<T>(path: string): Promise<T[]> {
  const firstPage = await apiRequest<Page<T> | T[]>(path);
  if (Array.isArray(firstPage)) return firstPage;

  const results = [...firstPage.results];
  let next = firstPage.next;
  while (next) {
    const nextPage = await apiRequest<Page<T> | T[]>(next);
    if (Array.isArray(nextPage)) {
      results.push(...nextPage);
      break;
    }
    results.push(...nextPage.results);
    next = nextPage.next;
  }
  return results;
}
