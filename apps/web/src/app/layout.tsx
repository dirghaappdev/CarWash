import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "नमस्ते ऑटो स्टेशन (@namaste.auto.station) — डिजिटल वॉश व अ‍ॅक्सेसरीज प्लॅटफॉर्म",
  description:
    "लाईव्ह क्यू व वेट-टाईम बोर्ड, ३-स्टेप अपॉइंटमेंट बुकिंग, नमस्ते वॉलेट Coins (१ Coin = ₹१), कार/बाईक अ‍ॅक्सेसरीज शॉप व मेंबरशिप प्लॅन्स. Powered by Dirgha Technologies, Pune.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@500;700;800&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#F8F9FA] text-[#1E293B]">
        <AppProvider>
          <Navbar />
          <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
          <footer className="mt-12 border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
            <span className="font-bold text-slate-700">नमस्ते ऑटो स्टेशन (@namaste.auto.station)</span> • Tech Partner:{" "}
            <span className="font-bold text-[#F26522]">Dirgha Technologies</span>
          </footer>
        </AppProvider>
      </body>
    </html>
  );
}
