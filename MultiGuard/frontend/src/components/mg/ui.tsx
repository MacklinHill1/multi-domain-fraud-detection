import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { CheckCircle2, LoaderCircle, Sparkles, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { riskClass, riskLabel, type RiskClass } from "@/lib/risk";

type IconT = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;

export function PageHeader({ eyebrow, title, subtitle, icon: Icon, aside }: { eyebrow: string; title: string; subtitle: string; icon?: IconT; aside?: ReactNode }) {
  return (
    <div className="mb-8 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
      <div className="min-w-0">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">{subtitle}</p>
      </div>
      {aside ?? (Icon && (
        <div className="relative hidden h-14 w-14 shrink-0 place-items-center rounded-2xl glass text-primary sm:grid">
          <div className="absolute inset-0 rounded-2xl bg-primary/10 blur-xl" />
          <Icon size={24} className="relative" />
        </div>
      ))}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("relative rounded-2xl glass p-6", className)}>{children}</section>;
}

export function ModelTag({ children }: { children: ReactNode }) {
  return <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-accent-foreground"><Sparkles size={11} />{children}</span>;
}

export function PrimaryButton({ loading, children, loadingText, className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean; loadingText?: string }) {
  return (
    <button
      {...rest}
      disabled={loading || rest.disabled}
      className={cn("group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow transition-all hover:brightness-110 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-70", className)}
    >
      <span className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      {loading ? <><LoaderCircle size={17} className="animate-spin" />{loadingText ?? "Analyzing..."}</> : children}
    </button>
  );
}

export const fieldClass = "w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 outline-hidden transition-all focus:border-primary/60 focus:bg-background/70 focus:ring-4 focus:ring-primary/15";

export function FieldLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return <label htmlFor={htmlFor} className="mb-2 block text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">{children}</label>;
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"><TriangleAlert size={16} className="mt-0.5 shrink-0" />{children}</p>;
}

export function useCountUp(target: number, duration = 1100) {
  const [v, setV] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = performance.now(); const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const e = 1 - Math.pow(1 - p, 3);
      setV(a + (target - a) * e);
      if (p < 1) raf = requestAnimationFrame(tick); else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

const tone: Record<RiskClass, { text: string; bg: string; stroke: string; ring: string }> = {
  high_risk: { text: "text-destructive", bg: "bg-destructive", stroke: "var(--destructive)", ring: "border-destructive/30 bg-destructive/10" },
  suspicious: { text: "text-warning", bg: "bg-warning", stroke: "var(--warning)", ring: "border-warning/30 bg-warning/10" },
  likely_legitimate: { text: "text-success", bg: "bg-success", stroke: "var(--success)", ring: "border-success/30 bg-success/10" },
};
export const riskTone = (level: unknown) => tone[riskClass(level)];

export function RiskBadge({ level }: { level: unknown }) {
  const t = riskTone(level);
  return <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium", t.ring, t.text)}><span className={cn("h-1.5 w-1.5 rounded-full", t.bg)} />{riskLabel(level)}</span>;
}

function Gauge({ score, level }: { score: number; level: unknown }) {
  const v = useCountUp(score);
  const r = 70, c = 2 * Math.PI * r * 0.75;
  const t = riskTone(level);
  return (
    <div className="relative h-44 w-44 shrink-0">
      <svg viewBox="0 0 180 180" className="h-full w-full -rotate-[225deg]">
        <circle cx="90" cy="90" r={r} fill="none" stroke="var(--muted)" strokeWidth="12" strokeDasharray={`${c} 999`} strokeLinecap="round" />
        <circle cx="90" cy="90" r={r} fill="none" stroke={t.stroke} strokeWidth="12" strokeDasharray={`${(c * v) / 100} 999`} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${t.stroke})` }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="font-display text-4xl font-semibold tabular-nums">{v.toFixed(v % 1 === 0 ? 0 : 1)}<span className="text-xl text-muted-foreground">%</span></p>
          <p className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground">RISK SCORE</p>
        </div>
      </div>
    </div>
  );
}

function ProbBar({ label, value, positive }: { label: string; value: number; positive: boolean }) {
  const [w, setW] = useState(0);
  useEffect(() => { const id = requestAnimationFrame(() => setW(value)); return () => cancelAnimationFrame(id); }, [value]);
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm"><span className="text-muted-foreground">{label}</span><strong className="tabular-nums">{value}%</strong></div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full transition-[width] duration-1000 ease-out", positive ? "bg-linear-to-r from-destructive/70 to-destructive" : "bg-linear-to-r from-primary to-glow")} style={{ width: `${w}%` }} />
      </div>
    </div>
  );
}

type Signal = { term: string; contribution?: number | string };

function SignalList({ title, signals, positive, empty }: { title: string; signals: Signal[]; positive: boolean; empty: string }) {
  return (
    <div className="rounded-xl border border-border bg-background/30 p-4">
      <h4 className={cn("mb-3 flex items-center gap-2 text-sm font-semibold", positive ? "text-destructive" : "text-success")}>
        {positive ? <TriangleAlert size={15} /> : <CheckCircle2 size={15} />}{title}
      </h4>
      {signals.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {signals.map((s, i) => (
            <span key={i} style={{ animationDelay: `${i * 40}ms` }} className={cn("animate-rise rounded-lg border px-2.5 py-1 font-mono text-xs", positive ? "border-destructive/25 bg-destructive/10 text-destructive" : "border-success/25 bg-success/10 text-success")}>{s.term}</span>
          ))}
        </div>
      ) : <p className="text-sm text-muted-foreground">{empty}</p>}
    </div>
  );
}

export function ResultPanel({ result, scoreLabel, positive, negative, signals, disclaimer }: {
  result: { risk_level: unknown; risk_score: number };
  scoreLabel: string;
  positive: { label: string; value: number };
  negative: { label: string; value: number };
  signals?: { positiveTitle: string; positive: Signal[]; positiveEmpty: string; negativeTitle: string; negative: Signal[]; negativeEmpty: string; description?: string; title?: string } | undefined;
  disclaimer: string;
}) {
  const t = riskTone(result.risk_level);
  return (
    <Card className="mt-6 overflow-hidden animate-rise">
      <div className={cn("absolute inset-x-0 top-0 h-px", t.bg)} />
      <div className={cn("pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full opacity-20 blur-3xl", t.bg)} />
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
        <div className="min-w-0">
          <p className="font-mono text-[11px] tracking-[0.22em] text-primary">MODEL OUTPUT</p>
          <h2 className="mt-1 text-2xl font-semibold">Analysis Results</h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-xs text-success"><CheckCircle2 size={13} />Analysis complete</span>
      </div>

      <div className="mt-6 grid gap-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
        <Gauge score={Number(result.risk_score)} level={result.risk_level} />
        <div className="min-w-0 space-y-5">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Risk Classification</p>
            <p className={cn("mt-1 font-display text-3xl font-semibold", t.text)}>{riskLabel(result.risk_level)}</p>
            <p className="mt-1 text-sm text-muted-foreground">{scoreLabel}: <span className="tabular-nums text-foreground">{result.risk_score}%</span></p>
          </div>
          <div className="space-y-4">
            <p className="text-sm font-semibold">Model Probabilities</p>
            <ProbBar label={positive.label} value={Number(positive.value)} positive />
            <ProbBar label={negative.label} value={Number(negative.value)} positive={false} />
          </div>
        </div>
      </div>

      {signals && (
        <div className="mt-8 border-t border-border pt-6">
          <h3 className="text-lg font-semibold">{signals.title ?? "Why did the model make this prediction?"}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{signals.description ?? "These words and phrases had the strongest influence on the model's prediction."}</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <SignalList title={signals.positiveTitle} signals={signals.positive} positive empty={signals.positiveEmpty} />
            <SignalList title={signals.negativeTitle} signals={signals.negative} positive={false} empty={signals.negativeEmpty} />
          </div>
        </div>
      )}
      <p className="mt-6 rounded-xl bg-muted/40 px-4 py-3 text-xs text-muted-foreground">{disclaimer}</p>
    </Card>
  );
}

export function AboutCard({ icon: Icon, text, details }: { icon: IconT; text: string; details: [string, string][] }) {
  return (
    <aside className="relative overflow-hidden rounded-2xl glass p-6">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/15 blur-2xl" />
      <div className="relative grid h-11 w-11 place-items-center rounded-xl bg-primary/15 text-primary animate-float"><Icon size={20} /></div>
      <h3 className="mt-4 font-semibold">About this detector</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
      <div className="my-5 h-px bg-border" />
      <dl className="space-y-3">
        {details.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-3 text-sm"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>
        ))}
      </dl>
    </aside>
  );
}

export function ScanningOverlay({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
      <div className="absolute inset-x-0 h-1/4 bg-linear-to-b from-transparent via-primary/15 to-transparent animate-scan" />
    </div>
  );
}
