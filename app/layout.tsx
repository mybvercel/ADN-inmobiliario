import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";
import { RevealObserver } from "@/components/client";
import { Medidor } from "@/components/medidor";
import { Suspense } from "react";

const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "ADN Inmobiliario · Consultoría y coaching para inmobiliarias",
    template: "%s · ADN Inmobiliario",
  },
  description:
    "Consultoría, capacitación y coaching para dueños de inmobiliarias, brokers y agentes. Diagnóstico, entrenamiento a medida y seguimiento. Presencial en CABA y GBA, online en todo el país.",
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "ADN Inmobiliario",
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#0b2540",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR" className={`${montserrat.variable} antialiased`}>
      <body className="min-h-dvh">
        {children}
        <Suspense fallback={null}>
          <RevealObserver />
          <Medidor />
        </Suspense>
      </body>
    </html>
  );
}
