import { useState } from "react";
import api, { apiError } from "@/lib/api";

/** Posts to an analysis endpoint and tracks loading, error and the latest result. */
export function useAnalyze<T>(fallback: string) {
  const [result, setResult] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const run = async (path: string, body: unknown) => {
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await api.post(path, body);
      setResult(res.data as T);
    } catch (err) {
      console.error(err);
      setError(apiError(err, fallback));
    } finally {
      setLoading(false);
    }
  };
  const reset = () => { setResult(null); setError(""); };
  return { result, loading, error, setError, run, reset };
}
