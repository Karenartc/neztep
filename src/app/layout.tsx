import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "Neztep",
  description: "Plataforma SaaS para onboarding universitario.",
  icons: {
    icon: "/Npurple.png",
  },
};

interface RootLayoutProps {
  children: React.ReactNode;
}

/**
 * Provides the global HTML shell, typography variables, and Tailwind styles.
 */
export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
