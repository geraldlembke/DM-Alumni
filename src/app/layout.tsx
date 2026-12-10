import type { Metadata } from "next";
import { Suspense } from "react";
import { Oswald, Plus_Jakarta_Sans } from "next/font/google";
import { Rueckmeldung } from "@/components/rueckmeldung";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

// next/font downloads the files at build time and serves them from this app: no request to Google on page load.
const oswald = Oswald({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-oswald" });
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "Alumni-Netzwerk DHBW Mannheim – MMK & MPG",
  description:
    "Das Netzwerk für Alumni und Studierende der DHBW Mannheim (MMK und MPG): Menschen finden, in Kontakt bleiben, Wissen teilen.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body className={`${oswald.variable} ${jakarta.variable} font-sans antialiased`}>
        <a
          href="#inhalt"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          Zum Inhalt springen
        </a>
        {children}
        <Toaster position="top-right" />
        {/* useSearchParams needs a Suspense boundary so pages can still be prerendered. */}
        <Suspense>
          <Rueckmeldung />
        </Suspense>
      </body>
    </html>
  );
}
