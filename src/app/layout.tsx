import type { Metadata } from "next";
import localFont from "next/font/local";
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
  metadataBase: new URL("https://tableetdes.fr"),
  title: "Table & Dés — Tables de JDR et jeux de société",
  description:
    "Table & Dés vous permet de proposer des tables de jeu de rôle ou de jeux de société, de choisir un jeu et une date, et de réserver votre place auprès du meneur de jeu.",
  openGraph: {
    title: "Table & Dés",
    description:
      "Trouvez votre prochaine table de jeu de rôle ou de jeu de société.",
    url: "https://tableetdes.fr",
    siteName: "Table & Dés",
    images: [
      {
        url: "/jannis-brandt-4mHaSX8zvJI-unsplash.jpg",
        width: 1200,
        height: 630,
        alt: "Table & Dés",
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
    <html lang="fr">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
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
              "bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100",
            style: {
              fontFamily: "var(--font-geist-sans)",
            },
          }}
        />
      </body>
    </html>
  );
}
