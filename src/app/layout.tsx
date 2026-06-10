import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "GrowUp - Premium Student Companion",
  description: "An elite, gamified productivity companion designed for modern students. Balancing academics, Qur'aan, coding, physical fitness, and reading with Bilic & Waxqabad.",
};

export const viewport: Viewport = {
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
    <html lang="en" className={`${outfit.variable} h-full antialiased`}>
      <body className="min-h-full font-sans bg-zinc-950 text-zinc-100 flex flex-col overflow-x-hidden selection:bg-teal-500/30 selection:text-teal-200">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}

