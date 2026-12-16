import type { AssetFacts, NetworkName } from "./types";
import { KNOWN_ISSUERS } from "./score";

const HORIZON: Record<NetworkName, string> = {
  mainnet: "https://horizon.stellar.org",
  testnet: "https://horizon-testnet.stellar.org",
};

async function getJson(url: string): Promise<any | null> {
  const res = await fetch(url, { headers: { accept: "application/json" }, cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Horizon ${res.status} for ${url}`);
  return res.json();
}

export async function fetchAssetFacts(code: string, issuer: string, network: NetworkName): Promise<AssetFacts> {
  const base = HORIZON[network];
  const [account, assets, book] = await Promise.all([
    getJson(`${base}/accounts/${issuer}`),
    getJson(`${base}/assets?asset_code=${encodeURIComponent(code)}&asset_issuer=${issuer}`),
    getJson(`${base}/order_book?selling_asset_type=credit_alphanum4&selling_asset_code=${encodeURIComponent(code)}&selling_asset_issuer=${issuer}&buying_asset_type=native&limit=20`).catch(() => null),
  ]);
  const asset = assets?._embedded?.records?.[0];
  const flags = account?.flags ?? {};
  const signers = account?.signers ?? [];
  const master = signers.find((s: any) => s.key === issuer);
  let memoRequired = false;
  try {
    const data = account?.data_attr?.["config.memo_required"];
    memoRequired = data ? Buffer.from(data, "base64").toString() === "1" : false;
  } catch { memoRequired = false; }
  return {
    code, issuer, network,
    issuerExists: Boolean(account),
    homeDomain: account?.home_domain ?? null,
    flags: {
      authRequired: Boolean(flags.auth_required),
      authRevocable: Boolean(flags.auth_revocable),
      authClawbackEnabled: Boolean(flags.auth_clawback_enabled),
      authImmutable: Boolean(flags.auth_immutable),
    },
    trustlines: asset?.accounts?.authorized ?? asset?.num_accounts ?? 0,
    supply: Number(asset?.balances?.authorized ?? asset?.amount ?? 0),
    signers: signers.length,
    thresholds: account?.thresholds ?? null,
    masterWeight: master?.weight ?? null,
    orderbook: book ? {
      bids: book.bids?.length ?? 0,
      asks: book.asks?.length ?? 0,
      bestBid: book.bids?.[0] ? Number(book.bids[0].price) : null,
      bestAsk: book.asks?.[0] ? Number(book.asks[0].price) : null,
    } : null,
    memoRequired,
    knownIssuer: KNOWN_ISSUERS[code.toUpperCase()]?.name ?? null,
  };
}

export async function fetchRates(): Promise<{ xlmUsd: number | null; usdNgn: number | null }> {
  try {
    const [cg, fx] = await Promise.all([
      fetch("https://api.coingecko.com/api/v3/simple/price?ids=stellar&vs_currencies=usd", { cache: "no-store" }).then(r => r.json()).catch(() => null),
      fetch("https://open.er-api.com/v6/latest/USD", { cache: "no-store" }).then(r => r.json()).catch(() => null),
    ]);
    return { xlmUsd: cg?.stellar?.usd ?? null, usdNgn: fx?.rates?.NGN ?? null };
  } catch { return { xlmUsd: null, usdNgn: null }; }
}
