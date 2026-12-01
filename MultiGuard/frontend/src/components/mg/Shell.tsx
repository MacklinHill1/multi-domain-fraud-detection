import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard, ScanSearch, ShieldAlert, Store, BriefcaseBusiness, History,
  ShieldCheck, ChevronRight, Menu, X,
} from "lucide-react";
import { ParticleField } from "./ParticleField";

export const NAV = [
  { section: "Workspace", items: [
    { to: "/", label: "Overview", title: "Overview", icon: LayoutDashboard },
    { to: "/history", label: "Analysis History", title: "Analysis History", icon: History },
  ] },
  { section: "Detection modules", items: [
    { to: "/reviews", label: "Review Detection", title: "Review Detection", icon: ScanSearch },
    { to: "/phishing", label: "Phishing Detection", title: "Phishing Detection", icon: ShieldAlert },
    { to: "/marketplace", label: "Marketplace Fraud", title: "Marketplace Fraud Detection", icon: Store },
    { to: "/jobs", label: "Job Scam Detection", title: "Job Scam Detection", icon: BriefcaseBusiness },
  ] },
] as const;

function Brand() {
  return (
    <div className="flex items-center gap-3 px-2">
      <div className="relative grid h-10 w-10 place-items-center rounded-xl bg-brand text-primary-foreground shadow-glow">
        <ShieldCheck size={21} strokeWidth={2.2} />
      </div>
      <div className="min-w-0">
        <p className="font-display text-lg font-semibold leading-none tracking-tight">MultiGuard</p>
        <p className="mt-1 font-mono text-[10px] tracking-[0.2em] text-muted-foreground">INTELLIGENCE PLATFORM</p>
      </div>
    </div>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="mt-8 flex-1 space-y-7">
      {NAV.map((g) => (
        <div key={g.section}>
          <p className="mb-2 px-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">{g.section}</p>
          <div className="space-y-1">
            {g.items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={onNavigate}
                  activeOptions={{ exact: true }}
                  className="group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-all hover:bg-sidebar-accent/60 hover:text-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground"
                >
                  <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 scale-y-0 rounded-r-full bg-brand transition-transform group-data-[status=active]:scale-y-100" />
                  <Icon size={18} strokeWidth={1.8} className="shrink-0 transition-transform group-hover:scale-110 group-data-[status=active]:text-primary" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function SidebarFooter() {
  return (
    <div className="rounded-xl border border-sidebar-border bg-surface/60 p-4">
      <div className="flex items-center gap-3">
        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-success animate-pulse-ring" />
        <div className="min-w-0">
          <p className="text-sm font-medium">System Online</p>
          <p className="text-xs text-muted-foreground">Detection services active</p>
        </div>
      </div>
      <p className="mt-3 font-mono text-[10px] tracking-[0.18em] text-muted-foreground/70">MULTIGUARD · 4/4 MODULES ACTIVE</p>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const current = NAV.flatMap((g): readonly { to: string; title: string }[] => g.items).find((i) => i.to === pathname);

  return (
    <div className="relative min-h-screen">
      <ParticleField />

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar p-5 backdrop-blur-xl lg:flex">
        <Brand />
        <NavList />
        <SidebarFooter />
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button aria-label="Close menu" className="absolute inset-0 bg-background/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="relative flex h-full w-72 flex-col border-r border-sidebar-border bg-popover p-5 animate-rise">
            <div className="flex items-center justify-between">
              <Brand />
              <button aria-label="Close menu" onClick={() => setOpen(false)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted"><X size={18} /></button>
            </div>
            <NavList onNavigate={() => setOpen(false)} />
            <SidebarFooter />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-border/60 bg-background/60 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button aria-label="Open menu" onClick={() => setOpen(true)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted lg:hidden"><Menu size={20} /></button>
              <div className="flex min-w-0 items-center gap-2 text-sm">
                <span className="text-muted-foreground">MultiGuard</span>
                <ChevronRight size={14} className="shrink-0 text-muted-foreground/60" />
                <strong className="truncate font-medium">{current?.title ?? "Overview"}</strong>
              </div>
            </div>
            <span className="hidden shrink-0 items-center gap-2 rounded-full border border-warning/30 bg-warning/10 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-warning sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-warning" />DEVELOPMENT ENVIRONMENT
            </span>
          </div>
        </header>
        <main key={pathname} className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-10 animate-rise">{children}</main>
      </div>
    </div>
  );
}
