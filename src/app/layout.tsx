import type { Metadata } from "next";
import { Noto_Sans_Kannada, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const notoSansKannada = Noto_Sans_Kannada({
  variable: "--font-kannada",
  subsets: ["kannada"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "KarnatakaExams - Govt Exam Prep",
  description:
    "Karnataka's best platform for government exam preparation. Practice mock tests for KAS, PSI, FDA, SDA, PDO and more in English and Kannada.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html className={`${inter.variable} ${notoSansKannada.variable}`}>
      <body className="min-h-screen bg-gray-50 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
