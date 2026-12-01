import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BriefcaseBusiness } from "lucide-react";
import { AboutCard, Card, ErrorNote, FieldLabel, ModelTag, PageHeader, PrimaryButton, ResultPanel, ScanningOverlay, fieldClass } from "@/components/mg/ui";
import { useAnalyze } from "@/hooks/use-analyze";
import type { Signal } from "@/lib/reports";

export const Route = createFileRoute("/jobs")({
  head: () => ({ meta: [{ title: "Job Scam Detection — MultiGuard" }, { name: "description", content: "Evaluate job postings for signs of fraudulent opportunities." }, { property: "og:title", content: "Job Scam Detection — MultiGuard" }, { property: "og:description", content: "Evaluate job postings for signs of fraudulent opportunities." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: JobDetection,
});

type Result = { risk_level: string; risk_score: number; probabilities: { fraudulent: number; legitimate: number }; explanation?: { fraudulent_signals: Signal[]; legitimate_signals: Signal[] } };

function JobDetection() {
  const [text, setText] = useState("");
  const a = useAnalyze<Result>("Could not analyze the job posting. Please try again.");
  const submit = () => {
    if (text.trim().length < 20) return a.setError("Please enter a job posting with at least 20 characters.");
    void a.run("/api/jobs/analyze", { job_text: text });
  };
  const r = a.result;
  return (
    <div>
      <PageHeader eyebrow="Detection module / 02" title="Job Scam Detection" subtitle="Evaluate job postings and identify potentially fraudulent opportunities." icon={BriefcaseBusiness} />
      <div>
        <Card className="relative">
          <ScanningOverlay active={a.loading} />
          <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div className="min-w-0"><h2 className="text-lg font-semibold">Job Posting Analysis</h2><p className="text-sm text-muted-foreground">Paste the full job posting you'd like to evaluate.</p></div>
            <ModelTag>TF-IDF + LOGISTIC REGRESSION</ModelTag>
          </div>
          <FieldLabel htmlFor="job-input">Job Posting</FieldLabel>
          <textarea id="job-input" rows={10} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste a job posting here, including the job description, requirements, company information, and benefits..." className={fieldClass} />
          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-muted-foreground">{text.length} characters</span>
            <PrimaryButton onClick={submit} loading={a.loading} loadingText="Analyzing..."><BriefcaseBusiness size={17} />Analyze Job Posting</PrimaryButton>
          </div>
          {a.error && <ErrorNote>{a.error}</ErrorNote>}
        </Card>
      </div>
      {r && (
        <ResultPanel result={r} scoreLabel="Fraud Risk Score"
          positive={{ label: "Potentially Fraudulent", value: r.probabilities.fraudulent }}
          negative={{ label: "Legitimate", value: r.probabilities.legitimate }}
          signals={r.explanation ? { positiveTitle: "Fraudulent Signals", positive: r.explanation.fraudulent_signals, positiveEmpty: "No strong fraudulent signals found.", negativeTitle: "Legitimate Signals", negative: r.explanation.legitimate_signals, negativeEmpty: "No strong legitimate signals found." } : undefined}
          disclaimer="This is a machine learning estimate, not definitive proof that a job posting is legitimate or fraudulent." />
      )}
      <div className="mt-6"><AboutCard icon={BriefcaseBusiness} text="This detector examines the language of job postings to estimate whether an opportunity may be fraudulent." details={[["Model", "Logistic Regression"], ["Text processing", "TF-IDF"], ["Output", "Fraud risk estimate"]]} /></div>
    </div>
  );
}
