import type { Metadata } from "next";
import { Inter, Outfit, Playfair_Display, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-cormorant" });

export const metadata: Metadata = {
  title: "Experience My India CRM",
  description: "Centralized CRM for Experience My India",
  authors: [{ name: "Experience My India" }],
  icons: {
    icon: "/icon.svg",
  },
  openGraph: {
    title: "Experience My India CRM",
    description: "Centralized CRM for Experience My India",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} ${playfair.variable} ${cormorant.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
