import api from "./api";

export type ReportType = "review" | "job" | "marketplace" | "phishing_email" | "phishing_url";
export type Signal = { term: string; contribution?: number | string };
export type Report = {
  id: number | string;
  type: ReportType;
  created_at: string;
  risk_level: string;
  risk_score: number;
  [key: string]: unknown;
};

/** Loads saved reports from all three history endpoints, newest first. */
export async function fetchAllReports(params: { search?: string; risk_level?: string; limit: number; offset: number }): Promise<Report[]> {
  const [r, j, m, pe, pu] = await Promise.all([
    api.get("/api/reviews/history", { params }),
    api.get("/api/jobs/history", { params }),
    api.get("/api/marketplace/history", { params }),
    api.get("/api/phishing/email/history", { params }),
    api.get("/api/phishing/url/history", { params }),
  ]);
  const tag = (data: { reports?: unknown[] }, type: ReportType) =>
    (data.reports ?? []).map((x) => ({ ...(x as object), type }) as Report);
  return [...tag(r.data, "review"), ...tag(j.data, "job"), ...tag(m.data, "marketplace"), ...tag(pe.data, "phishing_email"), ...tag(pu.data, "phishing_url")].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}
