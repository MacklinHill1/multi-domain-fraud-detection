import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ChevronDown, History, RefreshCw, Search } from "lucide-react";
import { Card, ErrorNote, PageHeader, RiskBadge, fieldClass } from "@/components/mg/ui";
import { fetchAllReports, type Report, type Signal } from "@/lib/reports";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/history")({
  head: () => ({ meta: [{ title: "Analysis History — MultiGuard" }, { name: "description", content: "Browse and search every saved MultiGuard analysis." }, { property: "og:title", content: "Analysis History — MultiGuard" }, { property: "og:description", content: "Browse and search every saved MultiGuard analysis." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: HistoryPage,
});

const TYPE_LABEL = { review: "Review Detection", job: "Job Scam Detection", marketplace: "Marketplace Fraud", phishing_email: "Phishing Email", phishing_url: "Phishing URL" } as const;
const HEADING = { review: "Review Report", job: "Job Report", marketplace: "Listing Report", phishing_email: "Email Report", phishing_url: "URL Report" } as const;

function details(r: Report) {
  const ex = (r["explanation"] ?? {}) as Record<string, Signal[] | undefined>;
  const pr = (r["probabilities"] ?? {}) as Record<string, number | undefined>;
  if (r.type === "phishing_email") return { text: r["email_text"], pl: "Potential Phishing", p: r["phishing_probability"], nl: "Safe", n: r["safe_probability"], sp: "", s1: undefined, sn: "", s2: undefined };
  if (r.type === "phishing_url") return { text: r["url"], pl: "Potential Phishing", p: r["phishing_probability"], nl: "Legitimate", n: r["legitimate_probability"], sp: "", s1: undefined, sn: "", s2: undefined };
  if (r.type === "job") return { text: r["job_text"], pl: "Potentially Fraudulent", p: r["fraudulent_probability"], nl: "Legitimate", n: r["legitimate_probability"], sp: "Fraudulent Signals", s1: ex["fraudulent_signals"], sn: "Legitimate Signals", s2: ex["legitimate_signals"] };
  if (r.type === "marketplace") return { text: r["title"], pl: "Potentially Fraudulent", p: pr["fraudulent"], nl: "Legitimate", n: pr["legitimate"], sp: "Fraud Warning Signs", s1: ex["fraudulent_signals"], sn: "Legitimate Signals", s2: ex["legitimate_signals"] };
  return { text: r["review_text"], pl: "Potentially Deceptive", p: r["deceptive_probability"], nl: "Truthful", n: r["truthful_probability"], sp: "Deceptive Signals", s1: ex["deceptive_signals"], sn: "Truthful Signals", s2: ex["truthful_signals"] };
}

function Signals({ title, items, bad }: { title: string; items: Signal[] | undefined; bad: boolean }) {
  return (
    <div className="rounded-xl border border-border bg-background/30 p-4">
      <p className="mb-2 text-sm font-medium">{title}</p>
      {items && items.length > 0 ? <div className="flex flex-wrap gap-2">{items.map((s, i) => <span key={i} className={cn("rounded-lg border px-2 py-0.5 font-mono text-xs", bad ? "border-destructive/25 bg-destructive/10 text-destructive" : "border-success/25 bg-success/10 text-success")}>{s.term}</span>)}</div>
        : <p className="text-sm text-muted-foreground">No strong signals found.</p>}
    </div>
  );
}

function HistoryPage() {
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [risk, setRisk] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { const t = setTimeout(() => setQ(search.trim()), 300); return () => clearTimeout(t); }, [search]);

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ["history", q, risk],
    queryFn: () => fetchAllReports({ ...(q ? { search: q } : {}), ...(risk ? { risk_level: risk } : {}), limit: 100, offset: 0 }),
  });
  const reports = data ?? [];

  return (
    <div>
      <PageHeader eyebrow="Workspace" title="Analysis History" subtitle="Browse, search and revisit every saved analysis." icon={History} />
      <Card className="mb-6">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px_auto]">
          <label className="relative block">
            <span className="sr-only">Search reports</span>
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search all analyzed reports..." className={cn(fieldClass, "pl-11")} />
          </label>
          <select aria-label="Risk level" value={risk} onChange={(e) => setRisk(e.target.value)} className={fieldClass}>
            <option value="">All Risk Levels</option>
            <option value="high_risk">High Risk</option>
            <option value="suspicious">Suspicious</option>
            <option value="likely_legitimate">Likely Legitimate</option>
          </select>
          <button type="button" onClick={() => void refetch()} className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground">
            <RefreshCw size={16} className={cn(isFetching && "animate-spin")} />Refresh
          </button>
        </div>
      </Card>

      {isError && <ErrorNote>Could not load analysis history. Make sure the MultiGuard service is running.</ErrorNote>}
      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl glass" />)}</div>
      ) : reports.length === 0 && !isError ? (
        <Card className="text-center"><History className="mx-auto text-muted-foreground" /><p className="mt-3 font-medium">No reports found</p><p className="text-sm text-muted-foreground">Run an analysis in any module and it will appear here.</p></Card>
      ) : (
        <div className="space-y-3">
          {reports.map((r, i) => {
            const key = `${r.type}-${r.id}`;
            const isOpen = open === key;
            const d = details(r);
            return (
              <div key={key} style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }} className="overflow-hidden rounded-2xl glass animate-rise">
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : key)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-5 text-left transition-colors hover:bg-primary/5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{HEADING[r.type]} #{String(r.id)}</span>
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] tracking-wider text-primary">{TYPE_LABEL[r.type].toUpperCase()}</span>
                      <RiskBadge level={r.risk_level} />
                    </div>
                    <p className="mt-1 truncate text-sm text-muted-foreground">{String(d.text ?? "")}</p>
                    <p className="mt-1 font-mono text-[11px] text-muted-foreground/70">{new Date(r.created_at).toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right"><p className="font-display text-xl font-semibold tabular-nums">{Number(r.risk_score).toFixed(2)}%</p><p className="text-xs text-muted-foreground">Risk Score</p></div>
                    <ChevronDown size={18} className={cn("text-muted-foreground transition-transform", isOpen && "rotate-180")} />
                  </div>
                </button>
                {isOpen && (
                  <div className="space-y-4 border-t border-border p-5 animate-rise">
                    {r.type === "marketplace" ? (
                      <dl className="grid gap-3 text-sm sm:grid-cols-2">
                        {([["Title", r["title"]], ["Price", `$${Number(r["price"]).toFixed(2)}`], ["Category", r["category"]], ["Seller", r["seller_information"] || "Not provided"], ["Payment method", r["payment_method"] || "Not provided"], ["Description", r["description"]]] as const).map(([k, v]) => (
                          <div key={k} className={cn(k === "Description" && "sm:col-span-2")}><dt className="text-xs uppercase tracking-wider text-muted-foreground">{k}</dt><dd className="mt-0.5">{String(v ?? "")}</dd></div>
                        ))}
                      </dl>
                    ) : (
                      <div><p className="mb-1 text-xs uppercase tracking-wider text-muted-foreground">{r.type === "job" ? "Original Job Posting" : r.type === "phishing_email" ? "Original Email" : r.type === "phishing_url" ? "Analyzed URL" : "Original Review"}</p><p className="whitespace-pre-wrap text-sm leading-relaxed">{String(d.text ?? "")}</p></div>
                    )}
                    <div className="grid gap-3 sm:grid-cols-2">
                      {([[d.pl, d.p], [d.nl, d.n]] as const).map(([l, v]) => (
                        <div key={l} className="rounded-xl border border-border bg-background/30 p-4"><p className="text-sm text-muted-foreground">{l}</p><p className="font-display text-xl font-semibold tabular-nums">{Number(v ?? 0).toFixed(2)}%</p></div>
                      ))}
                    </div>
                    {d.sp && <div className="grid gap-3 sm:grid-cols-2"><Signals title={d.sp} items={d.s1} bad /><Signals title={d.sn} items={d.s2} bad={false} /></div>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
