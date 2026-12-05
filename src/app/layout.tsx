import type { Metadata, Viewport } from "next";
import { Anton, Bebas_Neue, Inter } from "next/font/google";
import "./globals.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  display: "swap",
});

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LOKESH R // Full-Stack & MERN Developer — Scroll-Film Portfolio",
  description:
    "Interactive GTA-inspired scroll-scrubbed cinematic portfolio of Lokesh R, Full-Stack & MERN Stack Developer specializing in React.js, Next.js, Node.js, Express.js, and MongoDB.",
  keywords: [
    "Lokesh R",
    "Full-Stack Developer",
    "MERN Stack Developer",
    "Next.js Portfolio",
    "React Developer",
    "WebGL Scroll Portfolio",
  ],
  authors: [{ name: "Lokesh R", url: "https://github.com/Lokesh0728" }],
  openGraph: {
    title: "LOKESH R // Full-Stack & MERN Developer",
    description:
      "Scroll-driven open-world game-trailer portfolio showcasing projects, MERN engineering experience, and skills.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "LOKESH R // Full-Stack & MERN Developer",
    description:
      "Interactive GTA-inspired scroll-film portfolio of Lokesh R.",
  },
};

export const viewport: Viewport = {
  themeColor: "#07060b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${bebasNeue.variable} ${inter.variable}`}
    >
      <body className="font-sans bg-[#07060b] text-[#f8f6f2] selection:bg-[#ff2e88] selection:text-white">
        {children}
      </body>
    </html>
  );
}
