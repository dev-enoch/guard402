import { fetchAssetFacts, fetchRates } from "./horizon";
import { scoreAsset } from "./score";
import type { NetworkName } from "./types";

export async function runCheck(code: string, issuer: string, network: NetworkName) {
  const [facts, rates] = await Promise.all([fetchAssetFacts(code, issuer, network), fetchRates()]);
  const verdict = scoreAsset(facts, rates.xlmUsd, rates.usdNgn);
  return { facts, verdict, rates, checkedAt: new Date().toISOString() };
}
export function parseParams(url: URL) {
  const code = (url.searchParams.get("code") || "").trim();
  const issuer = (url.searchParams.get("issuer") || "").trim();
  const network = (url.searchParams.get("network") === "testnet" ? "testnet" : "mainnet") as NetworkName;
  return { code, issuer, network };
}
