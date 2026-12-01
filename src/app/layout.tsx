import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { AppVersionChecker } from "@/components/AppVersionChecker";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["400", "500", "600", "700", "800"],
});

const isProd = process.env.NODE_ENV === 'production';
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? (isProd ? '/BoatShare' : '');

export const metadata: Metadata = {
  title: "Boat Log · Vessel Tracker",
  description: "Shared vessel log, telemetry, and maintenance tracking for boat owners",
  applicationName: "Boat Log",
  manifest: `${basePath}/manifest.json`,
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Boat Log",
  },
  icons: {
    icon: [
      { url: `${basePath}/favicon.ico` },
      { url: `${basePath}/icons/icon-192.png`, sizes: "192x192", type: "image/png" },
    ],
    shortcut: `${basePath}/favicon.ico`,
    apple: `${basePath}/icons/apple-icon.png`,
  },
};

export const viewport: Viewport = {
  themeColor: "#080E1E",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${manrope.variable} h-full antialiased dark`}>
      <body className="min-h-full bg-[#080E1E] text-slate-100 flex flex-col font-sans select-none sm:select-auto">
        <AppVersionChecker />
        {children}
      </body>
    </html>
  );
}
