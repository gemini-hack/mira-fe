// app/layout.tsx
import type { Metadata } from "next";
import { Lato } from "next/font/google";
import "./globals.css";

const lato = Lato({
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"], // Lato available weights
  variable: "--font-lato",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mira AI - Care Coordination Platform",
  description:
    "A care coordination and operational visibility tool for long-term health programs",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${lato.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
