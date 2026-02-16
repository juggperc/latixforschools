import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";

import "./globals.css";

export const metadata: Metadata = {
  title: "Latix for Schools",
  description:
    "Serverless AI assistant platform for K-12 schools. Answer parent questions using approved school content.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full bg-slate-50">
      <body className={`${GeistSans.className} min-h-full bg-slate-50 text-slate-900 antialiased`}>{children}</body>
    </html>
  );
}
