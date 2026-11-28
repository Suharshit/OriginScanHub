import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "OriginScan Team Hub",
  description: "Tasks, progress and PRs for the OriginScan team",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
