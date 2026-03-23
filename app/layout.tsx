import type { Metadata } from "next";
import { Inter, Epilogue } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { CartProvider } from "@/components/CartContext";
import { SessionProvider } from "next-auth/react";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const epilogue = Epilogue({
  subsets: ["latin"],
  variable: "--font-epilogue",
  weight: ["400", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Garma Gharam — Hot & Served from Home",
    template: "%s | Garma Gharam",
  },
  description:
    "Order fresh, home-cooked meals from local home chefs in your city. गरमा घरम — गर्म और घर से",
  keywords: ["home food", "home chef", "homemade food", "tiffin", "dabba"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${epilogue.variable} font-sans min-h-screen`}>
        {/* Noise texture overlay */}
        <div className="noise-overlay" aria-hidden="true" />

        <SessionProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </SessionProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: "12px",
              fontSize: "14px",
              fontFamily: "Inter, sans-serif",
              background: "#0f240f",
              color: "#cfeac8",
              border: "1px solid rgba(64,74,59,0.5)",
            },
          }}
        />
      </body>
    </html>
  );
}
