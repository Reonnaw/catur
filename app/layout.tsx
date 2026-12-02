import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Umur Emas Pecatur Putri — Regresi, Interpolasi & Golden Section",
  description:
    "Kapan rating pecatur putri dunia mencapai puncak? Pemodelan data FIDE September 2025 dengan regresi polinomial, interpolasi, dan 11 metode optimasi.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#3f1a4d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
