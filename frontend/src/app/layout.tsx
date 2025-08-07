import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/store/providers";

export const metadata: Metadata = {
  title: "TechStore - Modern E-Commerce",
  description: "A modern e-commerce store built with Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
