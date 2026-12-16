export type NetworkName = "mainnet" | "testnet";
export interface AssetFacts {
  code: string; issuer: string; network: NetworkName;
  issuerExists: boolean; homeDomain: string | null;
  flags: { authRequired: boolean; authRevocable: boolean; authClawbackEnabled: boolean; authImmutable: boolean };
  trustlines: number; supply: number;
  signers: number; thresholds: { low: number; med: number; high: number } | null;
  masterWeight: number | null;
  orderbook: { bids: number; asks: number; bestBid: number | null; bestAsk: number | null } | null;
  memoRequired: boolean;
  knownIssuer: string | null;
}
export interface Reason { level: "good" | "warn" | "bad"; text: string; pidgin: string; }
export interface Verdict {
  score: number; label: "Looks OK" | "Careful" | "High risk";
  pidgin: string; action: string; reasons: Reason[];
  priceUsd: number | null; priceNgn: number | null;
}
