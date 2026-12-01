import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Store } from "lucide-react";
import { AboutCard, Card, ErrorNote, FieldLabel, ModelTag, PageHeader, PrimaryButton, ResultPanel, ScanningOverlay, fieldClass } from "@/components/mg/ui";
import { useAnalyze } from "@/hooks/use-analyze";
import type { Signal } from "@/lib/reports";

export const Route = createFileRoute("/marketplace")({
  head: () => ({ meta: [{ title: "Marketplace Fraud Detection — MultiGuard" }, { name: "description", content: "Identify suspicious marketplace listings and potential scams." }, { property: "og:title", content: "Marketplace Fraud Detection — MultiGuard" }, { property: "og:description", content: "Identify suspicious marketplace listings and potential scams." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: MarketplaceDetection,
});

const CATEGORIES = ["Electronics", "Furniture", "Clothing", "Vehicles", "Home & Garden", "Sports", "Collectibles", "Toys", "Other"];
const PAYMENTS = ["Cash on pickup", "Platform payment", "PayPal Goods and Services", "Bank transfer", "Wire transfer", "Gift cards", "Cryptocurrency", "Friends and Family payment"];
const URGENCY = ["None", "Limited time offer", "Multiple buyers interested", "Deposit required immediately", "Must pay today"];

type Result = { risk_level: string; risk_score: number; probabilities: { fraudulent: number; legitimate: number }; explanation?: { fraudulent_signals?: Signal[]; legitimate_signals?: Signal[] } };

function MarketplaceDetection() {
  const [f, setF] = useState({ title: "", description: "", price: "", category: "Electronics", seller: "", payment: "Cash on pickup", urgency: "None" });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));
  const a = useAnalyze<Result>("Could not analyze the marketplace listing. Please try again.");
  const submit = () => {
    if (f.title.trim().length < 3 || f.description.trim().length < 10 || f.seller.trim().length < 3 || f.price === "" || Number(f.price) < 0)
      return a.setError("Please provide a title, description, valid price, and seller information.");
    void a.run("/api/marketplace/analyze", { title: f.title, description: f.description, price: Number(f.price), category: f.category, seller_information: f.seller, payment_method: f.payment, urgency_signal: f.urgency });
  };
  const r = a.result;
  return (
    <div>
      <PageHeader eyebrow="Detection module / 04" title="Marketplace Fraud Detection" subtitle="Evaluate listings for suspicious sellers, payment requests, pricing, and scam signals." icon={Store} />
      <div>
        <Card className="relative">
          <ScanningOverlay active={a.loading} />
          <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div className="min-w-0"><h2 className="text-lg font-semibold">Listing Analysis</h2><p className="text-sm text-muted-foreground">Describe the listing you'd like to evaluate.</p></div>
            <ModelTag>LISTING RISK MODEL</ModelTag>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><FieldLabel htmlFor="listing-title">Listing Title</FieldLabel><input id="listing-title" value={f.title} onChange={set("title")} placeholder="Example: iPhone 15 Pro Max" className={fieldClass} /></div>
            <div className="sm:col-span-2"><FieldLabel htmlFor="listing-description">Listing Description</FieldLabel><textarea id="listing-description" rows={5} value={f.description} onChange={set("description")} placeholder="Describe the product, its condition, and the seller's message..." className={fieldClass} /></div>
            <div><FieldLabel htmlFor="listing-price">Price</FieldLabel><input id="listing-price" type="number" min="0" step="0.01" value={f.price} onChange={set("price")} placeholder="0.00" className={fieldClass} /></div>
            <div><FieldLabel htmlFor="listing-category">Product Category</FieldLabel><select id="listing-category" value={f.category} onChange={set("category")} className={fieldClass}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div className="sm:col-span-2"><FieldLabel htmlFor="seller-information">Seller Information</FieldLabel><textarea id="seller-information" rows={3} value={f.seller} onChange={set("seller")} placeholder="Describe the seller's profile, account history, or communication..." className={fieldClass} /></div>
            <div><FieldLabel htmlFor="payment-method">Payment Method</FieldLabel><select id="payment-method" value={f.payment} onChange={set("payment")} className={fieldClass}>{PAYMENTS.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><FieldLabel htmlFor="urgency-signal">Urgency Signal</FieldLabel><select id="urgency-signal" value={f.urgency} onChange={set("urgency")} className={fieldClass}>{URGENCY.map((c) => <option key={c}>{c}</option>)}</select></div>
          </div>
          <div className="mt-5 flex justify-end"><PrimaryButton onClick={submit} loading={a.loading} loadingText="Analyzing..."><Store size={17} />Analyze Listing</PrimaryButton></div>
          {a.error && <ErrorNote>{a.error}</ErrorNote>}
        </Card>
      </div>
      {r && (
        <ResultPanel result={r} scoreLabel="Fraud Risk Score"
          positive={{ label: "Potentially Fraudulent", value: r.probabilities.fraudulent }}
          negative={{ label: "Legitimate", value: r.probabilities.legitimate }}
          signals={{ title: "Observed Listing Signals", description: "Characteristics of this listing that influenced the estimate.", positiveTitle: "Fraud Warning Signs", positive: r.explanation?.fraudulent_signals ?? [], positiveEmpty: "No clear warning signs identified.", negativeTitle: "Protective Signals", negative: r.explanation?.legitimate_signals ?? [], negativeEmpty: "No clear protective signals identified." }}
          disclaimer="This is a machine learning estimate, not definitive proof that a listing is legitimate or fraudulent." />
      )}
      <div className="mt-6"><AboutCard icon={Store} text="MultiGuard combines listing text, pricing, payment methods and urgency cues to estimate the risk of a marketplace scam." details={[["Inputs", "Listing & seller"], ["Signals", "Price and listing signals"], ["Output", "Fraud risk estimate"]]} /></div>
    </div>
  );
}
