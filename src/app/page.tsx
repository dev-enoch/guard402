"use client";
import { useState } from "react";

const PRESETS = [
  { name: "Real USDC (Circle)", code: "USDC", issuer: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN", network: "mainnet" },
  { name: "Fake USDC (agent trap)", code: "USDC", issuer: "GDZQLLWQVFDOUMAEPDHP56ZWVD7VCC7F2SNL656KWSJNRHJ6KIXGAEUR", network: "mainnet" },
  { name: "AQUA (Aquarius)", code: "AQUA", issuer: "GBNZILSTVQZ4R7IKQDGHYGY2QXL5QOFJYQMXPKWRRM5PAV7Y4M67AQUA", network: "mainnet" },
];

export default function Home() {
  const [code, setCode] = useState("USDC");
  const [issuer, setIssuer] = useState(PRESETS[1].issuer);
  const [network, setNetwork] = useState("mainnet");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function check(c = code, i = issuer, n = network) {
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await fetch(`/api/check?code=${encodeURIComponent(c)}&issuer=${i}&network=${n}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Check failed");
      setResult(data);
    } catch (e: any) { setError(e.message); }
    setLoading(false);
  }
  const v = result?.verdict;
  const cls = v ? (v.label === "Looks OK" ? "ok" : v.label === "Careful" ? "warn" : "bad") : "";
  return (
    <main className="wrap">
      <section className="hero">
        <span className="badge">Stellar Hacks Full Orbit - x402 agent payments</span>
        <h1>Guard402</h1>
        <p>An AI agent almost buys fake USDC. Guard402 stops it. Paste a Stellar asset code and issuer, get a plain verdict in naira and Pidgin. Humans check free. Agents pay per check with x402 on Stellar testnet.</p>
        <div className="row">
          {PRESETS.map(p => <button key={p.name} className="btn2" onClick={() => { setCode(p.code); setIssuer(p.issuer); setNetwork(p.network); check(p.code, p.issuer, p.network); }}>{p.name}</button>)}
        </div>
      </section>
      <section className="card">
        <div className="grid">
          <div><label>Asset code</label><input value={code} onChange={e => setCode(e.target.value.toUpperCase())} /></div>
          <div><label>Network</label><select value={network} onChange={e => setNetwork(e.target.value)}><option value="mainnet">Mainnet</option><option value="testnet">Testnet</option></select></div>
        </div>
        <div style={{ marginTop: 14 }}><label>Issuer account (G address)</label><input value={issuer} onChange={e => setIssuer(e.target.value.trim())} /></div>
        <div className="row"><button className="btn" disabled={loading} onClick={() => check()}>{loading ? "Checking Horizon..." : "Scan before you trust"}</button></div>
        {error && <p className="bad">{error}</p>}
      </section>
      {v && (
        <section className="card">
          <div className={`score ${cls}`}>{v.score}/100 - {v.label}</div>
          <p><strong>{v.pidgin}</strong></p>
          <p className="muted">{v.action}</p>
          {v.priceNgn && <p>Price guide: <strong>NGN {v.priceNgn.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong> ({v.priceUsd?.toFixed(4)} USD)</p>}
          {v.reasons.map((r: any, i: number) => (
            <div className="reason" key={i}><span className={r.level === "good" ? "ok" : r.level === "warn" ? "warn" : "bad"}>{r.level.toUpperCase()}</span> {r.text}<small>{r.pidgin}</small></div>
          ))}
          <p className="muted">Trustlines: {result.facts.trustlines.toLocaleString()} - Supply: {result.facts.supply.toLocaleString()} - Home domain: {result.facts.homeDomain || "none"} - Signers: {result.facts.signers}</p>
        </section>
      )}
      <section className="card">
        <h2>For AI agents</h2>
        <p className="muted">Paid endpoint: <code>GET /api/agent/check?code=USDC&amp;issuer=G...&amp;network=mainnet</code> - price $0.01 testnet USDC via x402 exact scheme on stellar:testnet. Unpaid calls return HTTP 402 with payment requirements. Free human endpoint: <code>GET /api/check</code>.</p>
        <p className="muted">Agent rule: if verdict is High risk, stop the trade. If Careful, ask a human. Only proceed on Looks OK.</p>
      </section>
    </main>
  );
}
