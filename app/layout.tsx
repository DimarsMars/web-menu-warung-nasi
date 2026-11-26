import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal"],
});

// URL website untuk Open Graph — fallback aman jika env kosong/belum diset
// Hanya dipakai di server (build time), jadi tanpa prefix NEXT_PUBLIC_
const SITE_URL = process.env.SITE_URL?.trim() || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Warung Nasi Solo Pak Umar — Menu Hari Ini",
  description:
    "Cek menu terbaru dan ketersediaan menu Warung Nasi Solo Pak Umar. Update realtime!",
  // Open Graph — preview cantik saat link di-share ke WhatsApp/social media
  openGraph: {
    title: "Warung Nasi Solo Pak Umar — Menu Hari Ini",
    description:
      "Cek menu yang ready hari ini! Update langsung tanpa perlu tanya-tanya.",
    images: ["/og-image.png"],
    type: "website",
    locale: "id_ID",
  },
  // Twitter card
  twitter: {
    card: "summary_large_image",
    title: "Warung Nasi Solo Pak Umar — Menu Hari Ini",
    description: "Cek menu yang ready hari ini!",
    images: ["/og-image.png"],
  },
  // Ikon PWA & favicon
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
};

// Warna tema browser di HP
export const viewport: Viewport = {
  themeColor: "#2A4B3A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${jakarta.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
