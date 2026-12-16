// Demo AI agent: pays Guard402 $0.01 testnet USDC via x402, then obeys the verdict.
// Manual payload flow follows Stellar x402 quickstart, including fee clone for testnet facilitator.
// Usage: STELLAR_SECRET=S... node scripts/agent-pay.mjs [baseUrl] [code] [issuer]
import { Transaction, TransactionBuilder, xdr } from "@stellar/stellar-sdk";
import { x402Client, x402HTTPClient } from "@x402/fetch";
import { createEd25519Signer, getNetworkPassphrase } from "@x402/stellar";
import { ExactStellarScheme } from "@x402/stellar/exact/client";

const base = process.argv[2] || "http://localhost:3102";
const code = process.argv[3] || "USDC";
const issuer = process.argv[4] || "GDZQLLWQVFDOUMAEPDHP56ZWVD7VCC7F2SNL656KWSJNRHJ6KIXGAEUR";
if (!process.env.STELLAR_SECRET) { console.error("Set STELLAR_SECRET to a funded testnet account with USDC trustline and balance."); process.exit(1); }
const signer = createEd25519Signer(process.env.STELLAR_SECRET, "stellar:testnet");
const client = new x402Client().register("stellar:*", new ExactStellarScheme(signer, { url: "https://soroban-testnet.stellar.org" }));
const httpClient = new x402HTTPClient(client);
const url = `${base}/api/agent/check?code=${code}&issuer=${issuer}&network=mainnet`;
console.log("Agent", signer.address, "asking Guard402 about", code, issuer);
const first = await fetch(url);
console.log("Unpaid status", first.status);
const paymentRequired = httpClient.getPaymentRequiredResponse((n) => first.headers.get(n));
let payload = await client.createPaymentPayload(paymentRequired);
const passphrase = getNetworkPassphrase("stellar:testnet");
const tx = new Transaction(payload.payload.transaction, passphrase);
const envelope = xdr.TransactionEnvelope.fromXDR(payload.payload.transaction, "base64");
const sorobanData = envelope.v1.tx.ext.sorobanData;
if (sorobanData) {
  payload = { ...payload, payload: { ...payload.payload, transaction: TransactionBuilder.cloneFrom(tx, { fee: "1", sorobanData, networkPassphrase: passphrase }).build().toXDR() } };
}
const headers = httpClient.encodePaymentSignatureHeader(payload);
const res = await fetch(url, { headers });
console.log("Paid status", res.status);
try { console.log("Settlement:", httpClient.getPaymentSettleResponse((n) => res.headers.get(n))); } catch {}
const data = await res.json().catch(() => ({}));
console.log("Verdict:", data.verdict?.score, data.verdict?.label, "-", data.verdict?.pidgin);
console.log("Agent decision:", data.agentDecision);
if (data.agentDecision === "STOP_TRADE") console.log("Agent stops. Fake asset avoided.");
if (!res.ok) { console.log("Body:", JSON.stringify(data).slice(0, 500)); process.exit(1); }
