import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Clubhaus PT2 - Swipe Deck",
  description: "Full-screen swipe deck navigation framework",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

