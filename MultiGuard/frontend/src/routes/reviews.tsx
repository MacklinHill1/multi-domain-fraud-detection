import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ScanSearch } from "lucide-react";
import { AboutCard, Card, ErrorNote, FieldLabel, ModelTag, PageHeader, PrimaryButton, ResultPanel, ScanningOverlay, fieldClass } from "@/components/mg/ui";
import { useAnalyze } from "@/hooks/use-analyze";
import type { Signal } from "@/lib/reports";

export const Route = createFileRoute("/reviews")({
  head: () => ({ meta: [{ title: "Review Detection — MultiGuard" }, { name: "description", content: "Analyze product and service reviews for potentially deceptive content." }, { property: "og:title", content: "Review Detection — MultiGuard" }, { property: "og:description", content: "Analyze product and service reviews for potentially deceptive content." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: ReviewDetection,
});

type Result = { risk_level: string; risk_score: number; probabilities: { deceptive: number; truthful: number }; explanation?: { deceptive_signals: Signal[]; truthful_signals: Signal[] } };

function ReviewDetection() {
  const [text, setText] = useState("");
  const a = useAnalyze<Result>("Could not analyze the review. Please try again.");
  const submit = () => {
    if (text.trim().length < 10) return a.setError("Please enter a review with at least 10 characters.");
    void a.run("/api/reviews/analyze", { review_text: text });
  };
  const r = a.result;
  return (
    <div>
      <PageHeader eyebrow="Detection module / 01" title="Review Detection" subtitle="Analyze product and service reviews for potentially deceptive content." icon={ScanSearch} />
      <div>
        <Card className="relative">
          <ScanningOverlay active={a.loading} />
          <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div className="min-w-0"><h2 className="text-lg font-semibold">Review Analysis</h2><p className="text-sm text-muted-foreground">Enter the review you'd like the model to evaluate.</p></div>
            <ModelTag>TF-IDF + LOGISTIC REGRESSION</ModelTag>
          </div>
          <FieldLabel htmlFor="review-input">Review Text</FieldLabel>
          <textarea id="review-input" rows={9} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste a product or service review here..." className={fieldClass} />
          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-muted-foreground">{text.length} characters</span>
            <PrimaryButton onClick={submit} loading={a.loading} loadingText="Analyzing..."><ScanSearch size={17} />Analyze Review</PrimaryButton>
          </div>
          {a.error && <ErrorNote>{a.error}</ErrorNote>}
        </Card>
      </div>
      {r && (
        <ResultPanel result={r} scoreLabel="Deceptive Risk Score"
          positive={{ label: "Potentially Deceptive", value: r.probabilities.deceptive }}
          negative={{ label: "Truthful", value: r.probabilities.truthful }}
          signals={r.explanation ? { positiveTitle: "Deceptive Signals", positive: r.explanation.deceptive_signals, positiveEmpty: "No strong deceptive signals found.", negativeTitle: "Truthful Signals", negative: r.explanation.truthful_signals, negativeEmpty: "No strong truthful signals found." } : undefined}
          disclaimer="This is a machine learning estimate, not definitive proof that a review is genuine or deceptive." />
      )}
      <div className="mt-6"><AboutCard icon={ScanSearch} text="MultiGuard uses a trained machine learning pipeline to examine text patterns and estimate whether a review may be deceptive." details={[["Model", "Logistic Regression"], ["Text processing", "TF-IDF"], ["Output", "Risk estimate"]]} /></div>
    </div>
  );
}
