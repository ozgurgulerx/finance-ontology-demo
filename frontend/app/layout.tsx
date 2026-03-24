import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Isbank Control Room",
  description: "NordBank shock investigation control room rebuilt with Next, Tailwind, and Framer Motion.",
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
