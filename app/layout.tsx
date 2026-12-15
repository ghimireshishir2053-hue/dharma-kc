import type { Metadata, Viewport } from "next";
import {
  Space_Grotesk,
  Noto_Sans_Devanagari,
  Noto_Serif_Devanagari,
  JetBrains_Mono,
  Fraunces,
} from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/lib/i18n";
import { SiteProvider } from "@/lib/site";
import { siteValuesOrDefaults } from "@/lib/siteContent.server";
import MobileTabBar from "@/components/MobileTabBar";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const notoDeva = Noto_Sans_Devanagari({
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-deva",
  display: "swap",
});

const notoDevaSerif = Noto_Serif_Devanagari({
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-deva-serif",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "माननीय धर्मराज के.सी. — सांसद, लमजुङ",
  description:
    "Official portal of Hon. Dharma Raj K.C., Member of Parliament, Lamjung, House of Representatives, Nepal.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

// Saving in the admin portal refreshes pages at once; this is the safety net.
export const revalidate = 300;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const site = await siteValuesOrDefaults();
  return (
    <html
      lang="ne"
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${notoDeva.variable} ${notoDevaSerif.variable} ${jetbrains.variable} ${fraunces.variable}`}
    >
      <body>
        <LangProvider>
          <SiteProvider values={site}>
            <div className="page">{children}</div>
            <MobileTabBar />
          </SiteProvider>
        </LangProvider>
      </body>
    </html>
  );
}
