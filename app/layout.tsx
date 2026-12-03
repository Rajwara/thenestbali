import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Nest Bali - A Private Villa Sanctuary in Buwit, Tabanan",
  description:
    "The Nest - a private villa sanctuary for slow, intentional living in Buwit, Tabanan, Bali. Reservations opening 2027.",
  icons: { icon: { url: "/img/logo-forest.png", type: "image/png" } },
  openGraph: {
    title: "The Nest Bali - A Private Villa Sanctuary in Buwit, Tabanan",
    description:
      "A private villa sanctuary for slow, intentional living in Buwit, Tabanan, Bali. Reservations opening 2027.",
    images: ["/img/hero-jungle.jpg"],
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Gilda+Display&family=Great+Vibes&family=Inter+Tight:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
