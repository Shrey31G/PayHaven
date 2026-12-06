import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Host_Grotesk, JetBrains_Mono } from "next/font/google";
import { Provider } from "./provider";

const host = Host_Grotesk({ subsets: ["latin"], variable: "--font-text", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "PayHaven · digital wallet demo",
  description:
    "A demo digital wallet: add money from a simulated bank confirmed by a webhook, send it to other users and track every transaction. No real money.",
  openGraph: {
    title: "PayHaven · digital wallet demo",
    description: "Add money from a simulated bank, send it to other users and track every transaction. No real money.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#06525c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${host.variable} ${mono.variable}`} style={{ ["--font-display" as string]: "var(--font-text)" }}>
      <body>
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
