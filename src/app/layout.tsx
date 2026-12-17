import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Costellume | LLM Cost Optimizer",
  description:
    "Analyze your LLM API spending and discover personalized cost-saving opportunities.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}