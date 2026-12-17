"use client";

import { getToken } from "./auth";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

function getAuthHeaders(): HeadersInit {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    "x-admin-key": "camfoundr_admin_secret_2026",
  };
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const json = await res.json();
      message = json.message || json.error || message;
    } catch {
      // ignore JSON parse error
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export const api = {
  get<T = unknown>(path: string): Promise<T> {
    const fullUrl = path.startsWith("http")
      ? path
      : path.startsWith("/api")
      ? `${API_BASE}${path}`
      : `${API_BASE}/api/admin${path}`;

    return fetch(fullUrl, {
      method: "GET",
      headers: getAuthHeaders(),
    }).then((r) => handleResponse<T>(r));
  },

  post<T = unknown>(path: string, body?: unknown): Promise<T> {
    const fullUrl = path.startsWith("http")
      ? path
      : path.startsWith("/api")
      ? `${API_BASE}${path}`
      : `${API_BASE}/api/admin${path}`;

    return fetch(fullUrl, {
      method: "POST",
      headers: getAuthHeaders(),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }).then((r) => handleResponse<T>(r));
  },

  put<T = unknown>(path: string, body?: unknown): Promise<T> {
    const fullUrl = path.startsWith("http")
      ? path
      : path.startsWith("/api")
      ? `${API_BASE}${path}`
      : `${API_BASE}/api/admin${path}`;

    return fetch(fullUrl, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }).then((r) => handleResponse<T>(r));
  },

  delete<T = unknown>(path: string): Promise<T> {
    const fullUrl = path.startsWith("http")
      ? path
      : path.startsWith("/api")
      ? `${API_BASE}${path}`
      : `${API_BASE}/api/admin${path}`;

    return fetch(fullUrl, {
      method: "DELETE",
      headers: getAuthHeaders(),
    }).then((r) => handleResponse<T>(r));
  },
};
