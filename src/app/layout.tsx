import type { Metadata, Viewport } from "next";
import { Press_Start_2P } from "next/font/google";
import "./globals.css";
import PwaInit from "@/components/PwaInit";

const pixelFont = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pixel",
});

export const metadata: Metadata = {
  title: "Turnip Market — Online Pomodoro Timer App",
  description:
    "A Harvest Moon-inspired Pomodoro timer. Plant turnips during focus sessions, harvest them for Gold during breaks!",
  keywords: ["pomodoro", "timer", "harvest moon", "productivity", "farming"],
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Turnip Market",
  },
};

export const viewport: Viewport = {
  themeColor: "#87CEEB",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={pixelFont.variable}>
        <PwaInit />
        {children}
      </body>
    </html>
  );
}
