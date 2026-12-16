# Guard402 - scan before you trust

Safety layer for AI agents and humans on Stellar. Paste a Stellar asset code and issuer, get a plain verdict in naira and Pidgin English. Humans check free in the web UI. AI agents pay per check with x402 on Stellar testnet, then obey the decision: STOP_TRADE, ASK_HUMAN, or PROCEED.

Demo story: an AI agent almost buys fake USDC. The code says USDC, but the issuer is not Circle. Guard402 scores it 0/100 High risk, the agent stops, money saved.

Built for Stellar Hacks Full Orbit, deadline 29 Dec 2026.

Live demo: https://stellarguard.vercel.app

Try the free human check API:

```bash
curl "https://stellarguard.vercel.app/api/check?code=USDC&issuer=GDZQLLWQVFDOUMAEPDHP56ZWVD7VCC7F2SNL656KWSJNRHJ6KIXGAEUR&network=mainnet"
```

Verified live on 16 Dec 2026: fake USDC scored 0/100 High risk, real Circle USDC scored 86/100 Looks OK, unpaid agent API returned HTTP 402.

## How to run

One command after install:

```bash
npm install && npm run build && npm start
```

Open http://localhost:3000 and click a preset: Real USDC, Fake USDC, or AQUA. No API keys needed for human checks. Horizon public endpoints are used for mainnet and testnet reads.

## Agent paid endpoint

```bash
curl -i "http://localhost:3000/api/agent/check?code=USDC&issuer=GDZQLLWQVFDOUMAEPDHP56ZWVD7VCC7F2SNL656KWSJNRHJ6KIXGAEUR&network=mainnet"
```

Unpaid calls return HTTP 402 with x402 payment requirements: exact scheme, stellar:testnet, $0.01 testnet USDC.

Run the demo agent with a funded testnet account that has a USDC trustline and balance:

```bash
STELLAR_SECRET=S... node scripts/agent-pay.mjs http://localhost:3000
```

Facilitator: set GUARD402_FACILITATOR_API_KEY to a free OpenZeppelin Channels testnet key from https://channels.openzeppelin.com/testnet/gen for reliable settlement. Without a key the server falls back to the x402.org facilitator, which timed out on verify during our test on 16 Dec 2026.

## Verified on Stellar testnet

- Receiving account: GDFSQ7PA5JIK4H3A5S5TDIH6HPNO5GJKM2GWRT6U4R73CJNU42EMKJDV
- Agent account: GBNWMMNOC5PSMVADIZ7WCKXXCZXSOP63FFYSAVKURUIIG7PLALMEQCVT
- x402 settlement transaction: 29da352cf1e4d35393e34de583f9fa2a108b205c6d9ef6614a76f5771b6fad1e
- Explorer: https://stellar.expert/explorer/testnet/tx/29da352cf1e4d35393e34de583f9fa2a108b205c6d9ef6614a76f5771b6fad1e
- Result: agent paid 0.01 testnet USDC, received verdict 0/100 High risk for fake USDC, decision STOP_TRADE.

## Checks

- Known issuer match for popular codes like USDC, EURC, AQUA. Same code, different issuer is flagged as fake asset trick.
- Issuer flags: clawback, revocable authorization, authorization required, immutable.
- Home domain identity, trustline count, supply, order book depth against XLM.
- Signer setup and thresholds, memo required warning.
- Price guide in USD and NGN where a market or known stablecoin price exists.

## Tests

```bash
npm test
npm run typecheck
```

## Disclosure

Concept adapted from Pocket Guard, an earlier Solana safety app by the same builder. All Stellar code in this repo, Horizon checks, verdict rules for Stellar flags, x402 integration, and UI were written during Full Orbit from 16 Dec 2026.

## Honest limits

- Verdict is a risk signal, not financial advice and not a guarantee.
- Known issuer list is small in MVP. More assets can be added.
- Price guide uses public CoinGecko and exchange rate endpoints, can be unavailable.
- x402 settlement tested on testnet only. Mainnet needs a mainnet facilitator key and real USDC.
