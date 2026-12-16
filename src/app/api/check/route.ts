import { NextRequest, NextResponse } from "next/server";
import { parseParams, runCheck } from "@/lib/check";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  const { code, issuer, network } = parseParams(req.nextUrl);
  if (!code || !/^G[A-Z2-7]{55}$/.test(issuer)) return NextResponse.json({ error: "Provide code and a valid issuer G address." }, { status: 400 });
  try { return NextResponse.json(await runCheck(code, issuer, network)); }
  catch (e) { return NextResponse.json({ error: String(e) }, { status: 502 }); }
}
