import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tomato AI Care | Foliar Disease Detection",
  description:
    "AI decision-support tool for identifying tomato plant leaf diseases across 10 PlantVillage pathology classes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="herbarium-grain min-h-full flex flex-col bg-[#F6F8F5] text-[#0E2B1F]">
        <Navbar />
        <main className="relative z-10 flex-1">{children}</main>
        <footer className="relative z-10 border-t border-[#D5E2D8] bg-[#EBF2EC] py-7">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 text-xs text-[#42594D] sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="inline-flex items-center gap-2 font-medium text-[#0E2B1F]">
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rounded-full bg-[#C8232C]"
              />
              <span>Tomato AI Care. Foliar Pathology Decision Support.</span>
            </p>
            <p>
              Decision-support aid only. Always confirm field findings with a
              qualified agronomist.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
