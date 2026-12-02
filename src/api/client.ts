import {
  Cloth,
  ClothUpdatePayload,
  GarmentAIAnalysis,
  GenerateOutfitsRequest,
  Outfit,
  TokenResponse,
  TranslateResponse,
  User,
} from "./types";

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL?.trim() || "http://localhost:8000"
).replace(/\/+$/, "");

const TOKEN_STORAGE_KEY = "fitforge_jwt_token";
const USER_STORAGE_KEY = "fitforge_user";

type UnauthorizedListener = () => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

export function onUnauthorized(listener: UnauthorizedListener): () => void {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getStoredUser(): User | null {
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function setAuthSession(token: string, user: User): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearAuthSession(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

export class ApiError extends Error {
  status: number;
  endpoint: string;
  constructor(message: string, status: number, endpoint: string = "") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.endpoint = endpoint;
  }
}

async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (networkErr) {
    const rawMsg =
      networkErr instanceof Error ? networkErr.message : String(networkErr);
    const hint =
      options.body instanceof FormData
        ? "Could not reach the server to upload the image. Common causes in production: Nginx/proxy rejecting uploads > 1 MB (set client_max_body_size 10m;), missing CORS headers on a proxy error, or mixed HTTP/HTTPS."
        : "Could not reach the server. Check your network connection, CORS_ORIGINS, or backend availability.";
    throw new ApiError(
      `Network error (${rawMsg}) on ${options.method || "GET"} ${endpoint}. ${hint}`,
      0,
      endpoint
    );
  }

  if (response.status === 401) {
    clearAuthSession();
    unauthorizedListeners.forEach((cb) => cb());
  }

  if (!response.ok) {
    let errorDetail = `HTTP ${response.status} ${response.statusText || ""}`.trim();
    const contentType = response.headers.get("content-type") || "";

    if (response.status === 413) {
      errorDetail =
        "File is too large for the server or reverse proxy (HTTP 413). If the photo is under 8 MB, ensure Nginx has 'client_max_body_size 10m;' configured.";
    } else if (contentType.includes("application/json")) {
      try {
        const errJson = await response.json();
        if (typeof errJson.detail === "string") {
          errorDetail = `[HTTP ${response.status}] ${errJson.detail}`;
        } else if (Array.isArray(errJson.detail)) {
          const formatted = errJson.detail
            .map((e: { loc?: (string | number)[]; msg?: string }) => {
              const field = e.loc ? e.loc.slice(1).join(".") : "";
              return field ? `${field}: ${e.msg}` : e.msg;
            })
            .join("; ");
          errorDetail = `[HTTP ${response.status}] Validation error: ${formatted}`;
        }
      } catch {
        // Keep HTTP status fallback
      }
    } else {
      try {
        const text = (await response.text()).trim();
        if (text) {
          const cleanText = text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 180);
          errorDetail = `[HTTP ${response.status}] ${cleanText}`;
        }
      } catch {
        // Keep HTTP status fallback
      }
    }

    throw new ApiError(errorDetail, response.status, endpoint);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

// ---------------------------------------------------------------------------
// Authentication Endpoints
// ---------------------------------------------------------------------------
export const authApi = {
  login: (email_or_username: string, password: string) =>
    apiFetch<TokenResponse>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email_or_username, password }),
    }),

  register: (email: string, username: string, password: string) =>
    apiFetch<TokenResponse>("/api/v1/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, username, password }),
    }),

  getMe: () => apiFetch<User>("/api/v1/auth/me"),
};

// ---------------------------------------------------------------------------
// Wardrobe / Clothes Endpoints
// ---------------------------------------------------------------------------
export const clothesApi = {
  list: () => apiFetch<Cloth[]>("/api/v1/clothes"),

  analyzePhoto: (file: File, language: "en" | "es" = "en") => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("language", language);
    return apiFetch<GarmentAIAnalysis>("/api/v1/clothes/analyze", {
      method: "POST",
      body: formData,
    });
  },

  upload: (params: {
    file: File;
    name: string;
    description: string;
    category: string;
    subcategory?: string;
    color?: string;
    fit?: string;
    styles?: string[];
    weather?: string;
    season?: string;
    is_clean?: boolean;
  }) => {
    const formData = new FormData();
    formData.append("file", params.file);
    formData.append("name", params.name);
    formData.append("description", params.description);
    formData.append("category", params.category);
    if (params.subcategory) formData.append("subcategory", params.subcategory);
    if (params.color) formData.append("color", params.color);
    if (params.fit) formData.append("fit", params.fit);
    if (params.styles && params.styles.length > 0) {
      formData.append("styles", params.styles.join(", "));
    }
    if (params.weather) formData.append("weather", params.weather);
    if (params.season) formData.append("season", params.season);
    formData.append("is_clean", String(params.is_clean ?? true));

    return apiFetch<Cloth>("/api/v1/clothes", {
      method: "POST",
      body: formData,
    });
  },

  update: (clothId: string, payload: ClothUpdatePayload) =>
    apiFetch<Cloth>(`/api/v1/clothes/${clothId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  remove: (clothId: string) =>
    apiFetch<void>(`/api/v1/clothes/${clothId}`, {
      method: "DELETE",
    }),
};

// ---------------------------------------------------------------------------
// Outfits & AI Stylist Endpoints
// ---------------------------------------------------------------------------
export const outfitsApi = {
  list: () => apiFetch<Outfit[]>("/api/v1/outfits"),

  generateBatch: (payload: GenerateOutfitsRequest) =>
    apiFetch<Outfit[]>("/api/v1/outfits/generate", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  remove: (outfitId: string) =>
    apiFetch<void>(`/api/v1/outfits/${outfitId}`, {
      method: "DELETE",
    }),
};

// ---------------------------------------------------------------------------
// AI Utilities (On-demand bilingual fashion translation)
// ---------------------------------------------------------------------------
export const aiApi = {
  translate: (texts: string[], target_language: "en" | "es") =>
    apiFetch<TranslateResponse>("/api/v1/ai/translate", {
      method: "POST",
      body: JSON.stringify({ texts, target_language }),
    }),
};

// ---------------------------------------------------------------------------
// Protected Media Fetcher (JWT Authorization Header -> Blob)
// ---------------------------------------------------------------------------
export async function fetchProtectedImageBlob(
  imagePathOrEndpoint: string,
  signal?: AbortSignal
): Promise<Blob> {
  const token = getStoredToken();
  const headers = new Headers();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let targetUrl: string;
  if (imagePathOrEndpoint.startsWith("http")) {
    targetUrl = imagePathOrEndpoint;
  } else if (imagePathOrEndpoint.startsWith("/api/v1/media/")) {
    targetUrl = `${API_BASE_URL}${imagePathOrEndpoint}`;
  } else if (imagePathOrEndpoint.startsWith("/media/")) {
    const relative = imagePathOrEndpoint.replace(/^\/media\//, "");
    targetUrl = `${API_BASE_URL}/api/v1/media/${relative}`;
  } else {
    const clean = imagePathOrEndpoint.replace(/^\/+/, "");
    targetUrl = `${API_BASE_URL}/api/v1/media/${clean}`;
  }

  const response = await fetch(targetUrl, {
    method: "GET",
    headers,
    signal,
  });

  if (response.status === 401) {
    clearAuthSession();
    unauthorizedListeners.forEach((cb) => cb());
    throw new ApiError("Unauthorized media request", 401);
  }

  if (!response.ok) {
    throw new ApiError(
      `Failed to load image (${response.status})`,
      response.status
    );
  }

  return await response.blob();
}
