import axios from "axios";

// Talks to the MultiGuard FastAPI backend. Override with VITE_API_URL; defaults to the local dev server.
const baseURL = (import.meta.env["VITE_API_URL"] as string | undefined) ?? "http://127.0.0.1:8000";

const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

export function apiError(err: unknown, fallback: string): string {
  const detail = (err as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((d) => (d as { msg?: string })?.msg ?? "").filter(Boolean).join(", ") || fallback;
  return fallback;
}

export default api;
