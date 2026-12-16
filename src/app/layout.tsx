import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Guard402 - scan before you trust", description: "Safety layer for AI agents and humans on Stellar. Verdict in naira and Pidgin." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
