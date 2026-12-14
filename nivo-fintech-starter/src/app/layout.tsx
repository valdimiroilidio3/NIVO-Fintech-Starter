import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NIVO — Your money, in motion",
  description: "NIVO unified finance demo: banking, cards and crypto in one experience."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
