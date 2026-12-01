export type RiskClass = "high_risk" | "suspicious" | "likely_legitimate";

export function riskClass(level: unknown): RiskClass {
  const n = String(level ?? "").toLowerCase().replaceAll(" ", "_");
  if (n === "high_risk") return "high_risk";
  if (n === "suspicious") return "suspicious";
  return "likely_legitimate";
}

export function riskLabel(level: unknown): string {
  const c = riskClass(level);
  return c === "high_risk" ? "High Risk" : c === "suspicious" ? "Suspicious" : "Likely Legitimate";
}

export function isThreat(level: unknown): boolean {
  return riskClass(level) !== "likely_legitimate";
}
