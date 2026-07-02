import type { Metadata } from "next";
import { Lora, Raleway } from "next/font/google";
import "./globals.css";

const heading = Lora({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const body = Raleway({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Prakrithi Roots Hair Oil",
  description: "An immersive 3D Prakrithi Roots hair oil product page with a scroll-linked botanical blending story.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
