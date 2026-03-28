import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "QanoonBridge | Pakistan's Legal Management Platform",
  description:
    "A digital legal access & case aggregation platform for Pakistan. Connect with verified lawyers, submit cases, and get justice faster through geofencing and smart technology.",
  icons: {
    icon: "/QanoonBridge.jpeg",
    apple: "/QanoonBridge.jpeg",
  },
  keywords: [
    "legal tech",
    "Pakistan",
    "lawyers",
    "case management",
    "geofencing",
    "QanoonBridge",
    "access to justice",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${inter.variable} ${outfit.variable} antialiased min-h-screen bg-white font-sans`}
      >
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                fontSize: '13px',
                borderRadius: '6px',
                border: '1px solid #e5e7eb',
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
