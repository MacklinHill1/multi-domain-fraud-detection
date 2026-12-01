import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Link2, Mail, ShieldAlert } from "lucide-react";
import { AboutCard, Card, ErrorNote, FieldLabel, ModelTag, PageHeader, PrimaryButton, ResultPanel, ScanningOverlay, fieldClass } from "@/components/mg/ui";
import { useAnalyze } from "@/hooks/use-analyze";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/phishing")({
  head: () => ({ meta: [{ title: "Phishing Detection — MultiGuard" }, { name: "description", content: "Analyze suspicious emails, messages and links for phishing." }, { property: "og:title", content: "Phishing Detection — MultiGuard" }, { property: "og:description", content: "Analyze suspicious emails, messages and links for phishing." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: PhishingDetection,
});

type Result = { risk_level: string; risk_score: number; probabilities: { phishing: number; safe?: number; legitimate?: number } };

function PhishingDetection() {
  const [mode, setMode] = useState<"email" | "url">("email");
  const [email, setEmail] = useState("");
  const [url, setUrl] = useState("");
  const a = useAnalyze<Result>("Could not analyze the input. Please try again.");
  const switchMode = (m: "email" | "url") => { setMode(m); a.reset(); };
  const submit = () => {
    if (mode === "email") {
      if (email.trim().length < 10) return a.setError("Please enter an email or message with at least 10 characters.");
      void a.run("/api/phishing/email/analyze", { email_text: email });
    } else {
      if (url.trim().length < 5) return a.setError("Please enter a valid URL.");
      void a.run("/api/phishing/url/analyze", { url });
    }
  };
  const r = a.result;
  const tab = (m: "email" | "url", label: string, Icon: typeof Mail) => (
    <button type="button" onClick={() => switchMode(m)} aria-pressed={mode === m}
      className={cn("flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm transition-all", mode === m ? "bg-primary/15 text-foreground shadow-glow" : "text-muted-foreground hover:text-foreground")}>
      <Icon size={16} />{label}
    </button>
  );
  return (
    <div>
      <PageHeader eyebrow="Detection module / 03" title="Phishing Detection" subtitle="Analyze suspicious messages, links, and potential scams." icon={ShieldAlert} />
      <div>
        <Card className="relative">
          <ScanningOverlay active={a.loading} />
          <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div className="min-w-0"><h2 className="text-lg font-semibold">Phishing Analysis</h2><p className="text-sm text-muted-foreground">Choose what you'd like to check.</p></div>
            <ModelTag>{mode === "email" ? "TEXT CLASSIFIER" : "URL CLASSIFIER"}</ModelTag>
          </div>
          <div className="mb-5 flex gap-1 rounded-xl border border-border bg-background/40 p-1">
            {tab("email", "Email / Message", Mail)}{tab("url", "URL", Link2)}
          </div>
          {mode === "email" ? (
            <>
              <FieldLabel htmlFor="phishing-email-input">Email or Message</FieldLabel>
              <textarea id="phishing-email-input" rows={9} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Paste a suspicious email or message here..." className={fieldClass} />
            </>
          ) : (
            <>
              <FieldLabel htmlFor="phishing-url-input">URL</FieldLabel>
              <input id="phishing-url-input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/login" className={cn(fieldClass, "font-mono")} />
            </>
          )}
          <div className="mt-4 flex justify-end">
            <PrimaryButton onClick={submit} loading={a.loading} loadingText="Analyzing..."><ShieldAlert size={17} />{mode === "email" ? "Analyze Message" : "Analyze URL"}</PrimaryButton>
          </div>
          {a.error && <ErrorNote>{a.error}</ErrorNote>}
        </Card>
      </div>
      {r && (
        <ResultPanel result={r} scoreLabel="Phishing Risk Score"
          positive={{ label: "Phishing", value: r.probabilities.phishing }}
          negative={{ label: mode === "email" ? "Safe" : "Legitimate", value: (mode === "email" ? r.probabilities.safe : r.probabilities.legitimate) ?? 0 }}
          disclaimer="This is a machine learning estimate. Always verify unexpected requests through a trusted channel." />
      )}
      <div className="mt-6"><AboutCard icon={ShieldAlert} text="MultiGuard checks messages and links for patterns commonly used in phishing and online scams." details={[["Inputs", "Messages & URLs"], ["Method", "Machine learning"], ["Output", "Phishing risk"]]} /></div>
    </div>
  );
}
