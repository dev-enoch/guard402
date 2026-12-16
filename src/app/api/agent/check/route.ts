import { NextRequest, NextResponse } from "next/server";
import { withX402, x402ResourceServer } from "@x402/next";
import { HTTPFacilitatorClient } from "@x402/core/server";
import { ExactStellarScheme } from "@x402/stellar/exact/server";
import { parseParams, runCheck } from "@/lib/check";

export const dynamic = "force-dynamic";

// Testnet receiving account created for this hackathon demo. Override with GUARD402_PAY_TO.
const PAY_TO = process.env.GUARD402_PAY_TO || "GDFSQ7PA5JIK4H3A5S5TDIH6HPNO5GJKM2GWRT6U4R73CJNU42EMKJDV";
const FACILITATOR_API_KEY = process.env.GUARD402_FACILITATOR_API_KEY || "";
const FACILITATOR_URL = process.env.GUARD402_FACILITATOR_URL || (FACILITATOR_API_KEY ? "https://channels.openzeppelin.com/x402/testnet" : "https://www.x402.org/facilitator");

const facilitator = new HTTPFacilitatorClient({
  url: FACILITATOR_URL,
  createAuthHeaders: FACILITATOR_API_KEY ? async () => ({
    verify: { Authorization: `Bearer ${FACILITATOR_API_KEY}` },
    settle: { Authorization: `Bearer ${FACILITATOR_API_KEY}` },
    supported: { Authorization: `Bearer ${FACILITATOR_API_KEY}` },
  }) : undefined,
});
const server = new x402ResourceServer(facilitator)
  .register("stellar:testnet", new ExactStellarScheme());

const handler = async (req: NextRequest): Promise<NextResponse<any>> => {
  const { code, issuer, network } = parseParams(req.nextUrl);
  if (!code || !/^G[A-Z2-7]{55}$/.test(issuer)) return NextResponse.json({ error: "Provide code and a valid issuer G address." }, { status: 400 });
  const result = await runCheck(code, issuer, network);
  const decision = result.verdict.label === "High risk" ? "STOP_TRADE" : result.verdict.label === "Careful" ? "ASK_HUMAN" : "PROCEED";
  return NextResponse.json({ ...result, agentDecision: decision, paidVia: "x402 exact scheme on stellar:testnet" });
};

export const GET = withX402(
  handler,
  {
    "/api/agent/check": {
      accepts: { scheme: "exact", price: "$0.01", network: "stellar:testnet", payTo: PAY_TO },
      description: "Guard402 asset safety check for AI agents",
    },
  },
  server,
);
