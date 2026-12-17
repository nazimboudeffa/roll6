import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { ThemeProvider } from "next-themes";
import "./globals.css";

import { AuthProvider } from "@/components/providers";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Suspense } from "react";

import { Toaster } from "@/components/ui/sonner";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://roll6.net"),
  title: "Roll6 — Tables de jeu de rôle et jeux de société",
  description:
    "Roll6 vous permet de proposer des tables de jeu de rôle ou de jeux de société, de choisir un jeu et une date, et de réserver votre place auprès du meneur de jeu.",
  openGraph: {
    title: "Roll6",
    description:
      "Trouvez votre prochaine table de jeu de rôle ou de jeu de société.",
    url: "https://roll6.net",
    siteName: "Roll6",
    images: [
      {
        url: "/still-life-objects-with-role-playing-game-sheet_2.jpg",
        width: 1200,
        height: 630,
        alt: "Roll6",
      },
    ],
    locale: "fr_FR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <AuthProvider>
            <Navbar />
            <Suspense fallback={<div>Chargement...</div>}>{children}</Suspense>
            <Footer />
          </AuthProvider>
          <Toaster
            position="top-right"
            richColors
            closeButton
            duration={5000}
            toastOptions={{
              className:
                "bg-background text-foreground dark:bg-card dark:text-card-foreground",
              style: {
                fontFamily: "var(--font-geist-sans)",
              },
            }}
          />
          <Script
            defer
            data-domain="roll6.net"
            src="https://plausible.codewithadu.de/js/script.js"
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
