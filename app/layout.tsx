
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import ConditionalLayout from "../components/navigation/ConditionalLayout"
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kalaam",
  description: "Docstribe Kalaam",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} antialiased`}
      >

        <Providers>
          <ConditionalLayout>
            {children}
          </ConditionalLayout>
        </Providers>

      </body>
    </html>
  );
}
