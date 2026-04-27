import type { Metadata } from "next";
import { Inter, Playfair_Display, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthContext";
import ThemeProvider from "@/components/ThemeProvider";

/* ── Body font: Inter — clean, modern, highly legible ── */
const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
});

/* ── Display font: Playfair Display — premium, legal authority ── */
const playfair = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

/* ── Mono font: JetBrains Mono — case IDs, code ── */
const jetbrains = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "QanoonBridge | Pakistan's Legal Management Platform",
  description:
    "A digital legal access & case aggregation platform for Pakistan. Connect with verified lawyers, submit cases, and get justice faster through geofencing and smart technology.",
  icons: {
    icon: "/QanoonBridge.jpeg",
    apple: "/QanoonBridge.jpeg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className={`${inter.variable} ${playfair.variable} ${jetbrains.variable} antialiased min-h-screen`}
        style={{ background: 'var(--bg)', color: 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}
      >
        <AuthProvider>
          <ThemeProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  fontSize: '13.5px',
                  fontFamily: 'var(--font-sans)',
                  borderRadius: '10px',
                  border: '1.5px solid var(--border)',
                  background: 'var(--surface)',
                  color: 'var(--text-primary)',
                  boxShadow: '0 8px 24px rgba(15,23,42,0.10)',
                  fontWeight: '500',
                  letterSpacing: '-0.005em',
                },
                success: {
                  iconTheme: { primary: '#0F766E', secondary: '#fff' },
                },
                error: {
                  iconTheme: { primary: '#E11D48', secondary: '#fff' },
                },
              }}
            />
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
