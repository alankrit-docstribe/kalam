
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import ConditionalLayout from "../components/navigation/ConditionalLayout";
import { Toaster } from "sonner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kalaam",
  description: "Docstribe Kalaam",
  icons: {
    icon: "/images/docstribe-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="m-0 p-0">
      <body
        className={`${inter.variable} antialiased m-0 p-0`}
      >
        <Toaster position="top-center" richColors closeButton />
        <Providers>
          <ConditionalLayout>
            {children}
          </ConditionalLayout>
        </Providers>

      </body>
    </html>
  );
}
