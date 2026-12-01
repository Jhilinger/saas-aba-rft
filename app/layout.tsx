import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Symbols } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Símbolos arbitrarios (alquímicos y astronómicos) de los programas RFT: una fuente fija para que
// se vean iguales en cualquier tableta y nunca como emoji de colores
const simbolos = Noto_Sans_Symbols({
  variable: "--font-simbolos",
  subsets: ["symbols"],
  weight: "400",
  preload: false,
});

export const metadata: Metadata = {
  title: "Abacontext — Gestión clínica ABA y RFT",
  description: "Plataforma de gestión clínica, enseñanza y seguimiento de progreso para terapia ABA y RFT.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} ${simbolos.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
