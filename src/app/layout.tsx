import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TokenWise | LLM Cost Optimizer",
  description:
    "Analyze your LLM API spending and discover opportunities to reduce costs.",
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