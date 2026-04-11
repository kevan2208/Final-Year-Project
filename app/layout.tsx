import type { ReactNode } from "react";
import type { Metadata } from "next";
import { ScrollRevealInit } from "@/components/scroll-reveal-init";
import "./globals.css";

export const metadata: Metadata = {
  title: "SmartBudget-U — Student Budget Management",
  description: "A context-aware financial management system for university students. Prioritise tuition, living costs, and savings with an intelligent rule engine."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body>
        <ScrollRevealInit />
        {children}
      </body>
    </html>
  );
}
