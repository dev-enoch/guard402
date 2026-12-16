# DoraHacks submission draft - Guard402

Project name: Guard402 - scan before you trust

One liner: Safety layer for AI agents on Stellar. Agents pay per asset safety check with x402, humans check free, verdict in naira and Pidgin.

Description: AI agents can buy fake assets fast. On Stellar anyone can issue an asset called USDC, only the issuer tells you if it is real. Guard402 checks issuer identity against known issuers, clawback and freeze flags, home domain, trustlines, order book liquidity, signers, and memo required, then returns a score, plain reasons, price in naira, and an agent decision: STOP_TRADE, ASK_HUMAN, or PROCEED. Human web UI is free. Agent API is paid per check with x402 exact scheme on Stellar testnet at $0.01 testnet USDC.

Demo: click Fake USDC preset, verdict 0/100 High risk. Run scripts/agent-pay.mjs, agent pays, gets STOP_TRADE, fake asset avoided. Settlement tx 29da352cf1e4d35393e34de583f9fa2a108b205c6d9ef6614a76f5771b6fad1e on Stellar testnet.

Tech: Next.js TypeScript, Horizon mainnet and testnet, @x402/next, @x402/stellar, OpenZeppelin Channels facilitator, Vitest.

Links to fill: GitHub repo, live demo, demo video.
