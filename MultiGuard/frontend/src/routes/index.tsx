import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Activity, ArrowUpRight, BriefcaseBusiness, Clock3, Radar, ScanSearch, ShieldAlert, Store } from "lucide-react";
import { Card, PageHeader, PrimaryButton, useCountUp } from "@/components/mg/ui";
import { fetchAllReports } from "@/lib/reports";
import { isThreat, riskClass } from "@/lib/risk";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview — MultiGuard" },
      { name: "description", content: "Monitor detection activity across reviews, phishing, marketplace and job scam modules." },
      { property: "og:title", content: "Overview — MultiGuard" },
      { property: "og:description", content: "Monitor detection activity across every MultiGuard module." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Overview,
});

const modules = [
  { to: "/reviews", n: "01", title: "Review Detection", description: "Identify potentially deceptive product and service reviews.", icon: ScanSearch },
  { to: "/phishing", n: "03", title: "Phishing Detection", description: "Analyze suspicious messages, links, and potential scams.", icon: ShieldAlert },
  { to: "/marketplace", n: "04", title: "Marketplace Fraud", description: "Identify suspicious listings and potential marketplace scams.", icon: Store },
  { to: "/jobs", n: "02", title: "Job Scam Detection", description: "Evaluate job offers and identify potentially fraudulent opportunities.", icon: BriefcaseBusiness },
] as const;

function Stat({ label, icon: Icon, value, suffix, hint, delay, text }: { label: string; icon: typeof Activity; value?: number; suffix?: string; hint: string; delay: number; text?: string }) {
  const v = useCountUp(value ?? 0);
  return (
    <div style={{ animationDelay: `${delay}ms` }} className="group relative overflow-hidden rounded-2xl glass p-5 lift animate-rise">
      <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-primary/10 blur-2xl transition-opacity group-hover:opacity-100 opacity-50" />
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{label}</span>
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary"><Icon size={16} /></span>
      </div>
      <p className="mt-4 font-display text-3xl font-semibold tabular-nums">
        {text ?? Math.round(v)}{suffix && <span className="text-lg text-muted-foreground">{suffix}</span>}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function Donut({ parts }: { parts: { label: string; value: number; color: string }[] }) {
  const total = parts.reduce((a, p) => a + p.value, 0);
  const r = 52, c = 2 * Math.PI * r;
  let off = 0;
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          <circle cx="70" cy="70" r={r} fill="none" stroke="var(--muted)" strokeWidth="14" />
          {total > 0 && parts.map((p) => {
            const len = (p.value / total) * c;
            const el = <circle key={p.label} cx="70" cy="70" r={r} fill="none" stroke={p.color} strokeWidth="14" strokeDasharray={`${len} ${c}`} strokeDashoffset={-off} className="transition-all duration-1000" />;
            off += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center"><div><p className="font-display text-2xl font-semibold">{total}</p><p className="font-mono text-[10px] tracking-widest text-muted-foreground">REPORTS</p></div></div>
      </div>
      <ul className="w-full space-y-3">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-muted-foreground"><span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />{p.label}</span>
            <span className="tabular-nums font-medium">{p.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Overview() {
  // Refreshes every time Overview is opened, like the original dashboard.
  const { data, isError } = useQuery({
    queryKey: ["dashboard-reports"],
    queryFn: () => fetchAllReports({ limit: 500, offset: 0 }),
    staleTime: 0,
    refetchOnMount: "always",
  });
  if (isError) console.error("Could not load dashboard statistics");
  const reports = data ?? [];
  const threats = reports.filter((r) => isThreat(r.risk_level)).length;
  const recent = reports[0] ? new Date(reports[0].created_at).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }) : "No activity";
  const count = (c: string) => reports.filter((r) => riskClass(r.risk_level) === c).length;
  const byType = (t: string) => reports.filter((r) => r.type === t).length;
  const maxType = Math.max(1, byType("review"), byType("job"), byType("marketplace"));

  return (
    <div>
      <PageHeader
        eyebrow="Platform overview"
        title="Dashboard"
        subtitle="Monitor detection activity and manage your analysis workspace."
        aside={<span className="hidden shrink-0 items-center gap-2 rounded-full border border-success/30 bg-success/10 px-3 py-1.5 text-xs text-success sm:inline-flex"><span className="h-2 w-2 rounded-full bg-success animate-pulse-ring" />All systems operational</span>}
      />

      <div className="relative overflow-hidden rounded-3xl border border-primary/25 p-8 sm:p-10 shadow-glow">
        <div className="absolute inset-0 bg-linear-to-br from-accent via-surface to-background" />
        <div className="absolute inset-0 grid-bg opacity-70" />
        <div className="relative grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <span className="font-mono text-[11px] tracking-[0.24em] text-glow">MULTI-DOMAIN THREAT INTELLIGENCE</span>
            <h2 className="mt-3 text-3xl font-semibold sm:text-5xl">Welcome to <span className="text-gradient">MultiGuard</span></h2>
            <p className="mt-4 max-w-xl text-muted-foreground">A unified platform for identifying deceptive content across reviews, communications, marketplaces, and job offers.</p>
            <Link to="/reviews" className="mt-7 inline-block"><PrimaryButton type="button">Start an analysis<ArrowUpRight size={17} /></PrimaryButton></Link>
          </div>
          <div aria-hidden className="relative mx-auto hidden h-56 w-56 md:block">
            <div className="absolute inset-0 rounded-full border border-primary/20 animate-spin-slow [background:conic-gradient(from_0deg,transparent_70%,color-mix(in_oklab,var(--glow)_45%,transparent))]" />
            <div className="absolute inset-6 rounded-full border border-dashed border-primary/25" />
            <div className="absolute inset-14 rounded-full border border-primary/30 bg-primary/5" />
            <div className="absolute inset-0 grid place-items-center"><div className="grid h-20 w-20 place-items-center rounded-2xl bg-brand text-primary-foreground shadow-glow animate-float"><Radar size={38} strokeWidth={1.6} /></div></div>
            <span className="absolute left-6 top-10 h-2 w-2 rounded-full bg-destructive shadow-[0_0_12px_var(--destructive)]" />
            <span className="absolute bottom-12 right-4 h-2 w-2 rounded-full bg-warning shadow-[0_0_12px_var(--warning)]" />
            <span className="absolute right-12 top-4 h-1.5 w-1.5 rounded-full bg-success shadow-[0_0_12px_var(--success)]" />
          </div>
        </div>
      </div>

      <div className="mt-10 mb-4"><h2 className="text-xl font-semibold">Platform Activity</h2><p className="text-sm text-muted-foreground">Overview of your saved detection analyses.</p></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat delay={0} label="Total Analyses" icon={Activity} value={reports.length} hint="Total saved reports" />
        <Stat delay={80} label="Potential Threats" icon={ShieldAlert} value={threats} hint="Suspicious or high-risk reports" />
        <Stat delay={160} label="Detection Modules" icon={ScanSearch} value={4} suffix=" / 4" hint="All modules active" />
        <Stat delay={240} label="Recent Activity" icon={Clock3} text={recent} hint="Most recent analysis" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card><h3 className="font-semibold">Risk distribution</h3><p className="mb-5 text-sm text-muted-foreground">Classification of saved reports.</p>
          <Donut parts={[
            { label: "High Risk", value: count("high_risk"), color: "var(--destructive)" },
            { label: "Suspicious", value: count("suspicious"), color: "var(--warning)" },
            { label: "Likely Legitimate", value: count("likely_legitimate"), color: "var(--success)" },
          ]} />
        </Card>
        <Card><h3 className="font-semibold">Reports by module</h3><p className="mb-5 text-sm text-muted-foreground">Saved analyses per detection module.</p>
          <div className="space-y-5">
            {([["Review Detection", "review"], ["Job Scam Detection", "job"], ["Marketplace Fraud", "marketplace"]] as const).map(([l, t]) => (
              <div key={t}><div className="mb-2 flex justify-between text-sm"><span className="text-muted-foreground">{l}</span><span className="tabular-nums">{byType(t)}</span></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-brand transition-[width] duration-1000" style={{ width: `${(byType(t) / maxType) * 100}%` }} /></div></div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-10 mb-4"><h2 className="text-xl font-semibold">Detection Modules</h2><p className="text-sm text-muted-foreground">Specialized machine learning tools for different types of deception.</p></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {modules.map((m, i) => {
          const Icon = m.icon;
          return (
            <Link key={m.to} to={m.to} style={{ animationDelay: `${i * 70}ms` }} className="group relative flex flex-col overflow-hidden rounded-2xl glass p-5 lift animate-rise">
              <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-primary/0 to-glow/0 transition-colors duration-500 group-hover:from-primary/10 group-hover:to-glow/5" />
              <div className="relative flex items-center justify-between">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/15 text-primary transition-transform group-hover:scale-110 group-hover:rotate-[-6deg]"><Icon size={20} /></div>
                <span className="rounded-full border border-success/30 bg-success/10 px-2 py-0.5 font-mono text-[10px] tracking-widest text-success">ACTIVE</span>
              </div>
              <p className="relative mt-5 font-mono text-[10px] tracking-widest text-muted-foreground">MODULE / {m.n}</p>
              <h3 className="relative mt-1 font-semibold">{m.title}</h3>
              <p className="relative mt-2 flex-1 text-sm text-muted-foreground">{m.description}</p>
              <span className="relative mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary">Open module<ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
