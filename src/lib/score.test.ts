import { describe, expect, it } from "vitest";
import { scoreAsset } from "./score";
import type { AssetFacts } from "./types";

const base: AssetFacts = {
  code: "USDC", issuer: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN", network: "mainnet",
  issuerExists: true, homeDomain: "circle.com",
  flags: { authRequired: false, authRevocable: true, authClawbackEnabled: true, authImmutable: false },
  trustlines: 200000, supply: 1000000, signers: 1, thresholds: { low: 0, med: 1, high: 1 }, masterWeight: 1,
  orderbook: { bids: 10, asks: 10, bestBid: 5, bestAsk: 5.1 }, memoRequired: false, knownIssuer: "Circle",
};
describe("scoreAsset", () => {
  it("real USDC is not high risk despite clawback flag", () => {
    const v = scoreAsset(base, 0.2, 1500);
    expect(v.label).not.toBe("High risk");
    expect(v.priceNgn).toBe(1500);
  });
  it("fake USDC issuer is high risk", () => {
    const v = scoreAsset({ ...base, issuer: "GDZQLLWQVFDOUMAEPDHP56ZWVD7VCC7F2SNL656KWSJNRHJ6KIXGAEUR", homeDomain: null, trustlines: 6, orderbook: { bids: 0, asks: 0, bestBid: null, bestAsk: null } }, 0.2, 1500);
    expect(v.label).toBe("High risk");
    expect(v.reasons.some(r => r.text.includes("NOT from Circle"))).toBe(true);
  });
  it("missing issuer scores zero", () => {
    expect(scoreAsset({ ...base, issuerExists: false }, null, null).score).toBe(0);
  });
  it("no em dashes in verdict text", () => {
    const v = scoreAsset(base, 0.2, 1500);
    expect(JSON.stringify(v)).not.toContain("\u2014");
  });
});
