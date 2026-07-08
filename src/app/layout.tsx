import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";
import { AuthProvider } from "@/contexts/AuthContext";
import { ToastProvider } from "@/contexts/ToastContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Escalô Musical - Aprenda Leitura Musical",
  description:
    "Plataforma gamificada para aprender leitura musical. Treine notas na pauta, figuras rítmicas e muito mais!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white">
        <AuthProvider>
          <ToastProvider>
            {/* Main content */}
            <main className="flex-1">{children}</main>

            {/* Navigation */}
            <Navigation />
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
