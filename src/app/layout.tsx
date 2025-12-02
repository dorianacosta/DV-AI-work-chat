import React from "react";
import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "../lib/theme-provider";
import ClientLayout from "./ClientLayout";
import AnimatedBackground from "../components/AnimatedBackground";



export const metadata: Metadata = {
  title: "LegalMind AI - Professional Legal Assistant",
  description: "Advanced AI-powered legal research and consultation platform for law firms. Streamline your practice with intelligent legal analysis and professional support.",
  keywords: "legal AI, law firm software, legal research, professional legal assistant, case analysis, legal consultation",
  authors: [{ name: "Legal Tech Solutions" }],
  // Add Adobe Fonts
  other: {
    'typekit': 'YOUR-KIT-ID', // Replace with your Adobe Fonts kit ID
  }
};

export const viewport = {
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head />
      <body className="antialiased selection:bg-red-500/20">
        <AnimatedBackground />
        <ThemeProvider>
          <ClientLayout>
            {children}
          </ClientLayout>
        </ThemeProvider>
      </body>
    </html>
  );
}
