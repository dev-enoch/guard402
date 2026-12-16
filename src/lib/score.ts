import type { AssetFacts, Reason, Verdict } from "./types";

// Known issuers for popular codes. A matching code from another issuer is the classic fake asset trick.
export const KNOWN_ISSUERS: Record<string, { issuer: string; name: string }> = {
  USDC: { issuer: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN", name: "Circle" },
  EURC: { issuer: "GDHU6WRG4IEQXM5NZ4BMPKOXHW76MZM4Y2IEMFDVXBSDP6SJY4ITNPP2", name: "Circle" },
  AQUA: { issuer: "GBNZILSTVQZ4R7IKQDGHYGY2QXL5QOFJYQMXPKWRRM5PAV7Y4M67AQUA", name: "Aquarius" },
};

export function scoreAsset(f: AssetFacts, xlmUsd: number | null, usdNgn: number | null): Verdict {
  const reasons: Reason[] = [];
  let score = 100;
  const known = KNOWN_ISSUERS[f.code.toUpperCase()];

  if (!f.issuerExists) {
    return { score: 0, label: "High risk", pidgin: "Issuer account no even exist. No touch am.", action: "Do not buy or accept this asset.", reasons: [{ level: "bad", text: "Issuer account was not found on Horizon.", pidgin: "Issuer account no dey chain at all." }], priceUsd: null, priceNgn: null };
  }
  if (known && f.network === "mainnet") {
    if (known.issuer === f.issuer) reasons.push({ level: "good", text: `Issuer matches the known ${known.name} issuer for ${f.code}.`, pidgin: `Na the real ${known.name} issuer be this.` });
    else { score -= 55; reasons.push({ level: "bad", text: `This ${f.code} is NOT from ${known.name}. Same code, different issuer. This is how fake assets work.`, pidgin: `Fake ${f.code} alert. Code resemble, issuer different.` }); }
  }
  if (f.flags.authClawbackEnabled) { score -= 18; reasons.push({ level: "bad", text: "Clawback is enabled. The issuer can take tokens back from your account.", pidgin: "Issuer fit clawback your token anytime." }); }
  if (f.flags.authRevocable) { score -= 14; reasons.push({ level: "warn", text: "Authorization is revocable. The issuer can freeze your trustline.", pidgin: "Issuer fit freeze your balance." }); }
  if (f.flags.authRequired) { score -= 6; reasons.push({ level: "warn", text: "Authorization is required before you can hold this asset.", pidgin: "You need issuer permission before you hold am." }); }
  if (f.flags.authImmutable) reasons.push({ level: "good", text: "Issuer flags are immutable. Rules cannot be changed later.", pidgin: "Rules don lock, issuer no fit change am later." });
  if (!f.homeDomain) { score -= 10; reasons.push({ level: "warn", text: "Issuer has no home domain, so there is no website identity to verify.", pidgin: "No website identity for issuer. Who be dem?" }); }
  else reasons.push({ level: "good", text: `Issuer home domain: ${f.homeDomain}.`, pidgin: `Issuer get website identity: ${f.homeDomain}.` });

  if (f.trustlines < 10) { score -= 20; reasons.push({ level: "bad", text: `Only ${f.trustlines} trustlines. Almost nobody holds this asset.`, pidgin: `Na only ${f.trustlines} people hold am. E be like ghost token.` }); }
  else if (f.trustlines < 1000) { score -= 8; reasons.push({ level: "warn", text: `${f.trustlines.toLocaleString()} trustlines. Adoption is still small.`, pidgin: "People wey hold am still small." }); }
  else reasons.push({ level: "good", text: `${f.trustlines.toLocaleString()} trustlines hold this asset.`, pidgin: "Plenty people dey hold am." });

  if (!f.orderbook || (f.orderbook.bids === 0 && f.orderbook.asks === 0)) { score -= 15; reasons.push({ level: "bad", text: "No order book market against XLM. You may not be able to sell.", pidgin: "No market to sell am. Your money fit trap." }); }
  else if (f.orderbook.bids < 3) { score -= 7; reasons.push({ level: "warn", text: "Order book is thin. Selling may move the price hard.", pidgin: "Market thin, sell fit crash price." }); }
  else reasons.push({ level: "good", text: `Live order book with ${f.orderbook.bids} bid levels against XLM.`, pidgin: "Market dey, you fit sell." });

  if (f.signers <= 1 && (f.masterWeight ?? 0) >= (f.thresholds?.high ?? 1)) { score -= 8; reasons.push({ level: "warn", text: "Issuer is controlled by a single key. One leaked key controls everything.", pidgin: "Na one key control issuer. If e leak, wahala." }); }
  else if (f.signers > 1) reasons.push({ level: "good", text: `Issuer uses ${f.signers} signers with thresholds.`, pidgin: "Issuer get multisig protection." });

  if (f.memoRequired) reasons.push({ level: "warn", text: "This account requires a memo. Payments without memo can be lost.", pidgin: "Memo compulsory, if you forget am money fit loss." });

  score = Math.max(0, Math.min(100, score));
  const label = score >= 75 ? "Looks OK" : score >= 45 ? "Careful" : "High risk";
  const pidgin = label === "Looks OK" ? "E look legit, but still confirm issuer before you send money." : label === "Careful" ? "Shine your eye. Some red flags dey." : "No touch am. Risk too high.";
  const action = label === "Looks OK" ? "Safe to proceed after confirming the issuer address." : label === "Careful" ? "Verify the issuer from the project official site before buying." : "Do not buy. An agent should stop this trade.";

  let priceUsd: number | null = null;
  if (f.code.toUpperCase() === "USDC" && known?.issuer === f.issuer) priceUsd = 1;
  else if (f.orderbook?.bestBid && xlmUsd) priceUsd = f.orderbook.bestBid * xlmUsd;
  const priceNgn = priceUsd && usdNgn ? priceUsd * usdNgn : null;
  return { score, label, pidgin, action, reasons, priceUsd, priceNgn };
}
