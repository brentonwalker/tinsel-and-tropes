import type { Metadata } from "next";
import { Courier_Prime, Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-display",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const courierPrime = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tinsel & Tropes — The Holiday Pitch Studio",
  description:
    "Dial the flannel density, cast your family, and greenlight a complete cozy-prestige holiday movie treatment—complete with 3-act beat sheet, 78-minute misunderstanding, cold read script, and living-room Couch Mode.",
  openGraph: {
    title: "Tinsel & Tropes — The Holiday Pitch Studio",
    description:
      "A boutique holiday writers' room in your browser. Spin tropes, cast your family, read the cold open aloud, and play Trope Bingo.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-season="christmas"
      className={`${fraunces.variable} ${plusJakartaSans.variable} ${courierPrime.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
