import type { Metadata } from "next";
import { Cinzel, Outfit } from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Himesh | Every Legend Begins With A Journey",
  description: "A cinematic, Prince of Persia inspired portfolio. Explore immersive digital experiences, scalable applications, and legendary products built by Himesh.",
  openGraph: {
    title: "Himesh | Prince of Persia Inspired Portfolio",
    description: "Explore the ancient kingdoms of digital craft and scalable engineering in this cinematic portfolio.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${outfit.variable}`}
      style={{ scrollBehavior: "smooth" }}
    >
      <body>
        {children}
      </body>
    </html>
  );
}
