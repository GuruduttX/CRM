import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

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
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
