import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Noto_Serif_Tamil, Rosarivo } from "next/font/google";
import { storeSchema } from "@/controllers/shop.controller";
import { introScript } from "@/lib/intro-script";
import { shop } from "@/models/shop.model";
import { Cursor } from "@/views/layout/Cursor";
import { Footer } from "@/views/layout/Footer";
import { Header } from "@/views/layout/Header";
import { Loader } from "@/views/layout/Loader";
import { SmoothScroll } from "@/views/layout/SmoothScroll";
import { TrayProvider } from "@/views/layout/Tray";
import "./globals.css";

const rosarivo = Rosarivo({ variable: "--font-rosarivo", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });
const tamil = Noto_Serif_Tamil({ variable: "--font-tamil-serif", subsets: ["tamil"], weight: "400", preload: false });

const site = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: `${shop.name} | 1 gram gold jewellery in Erode`, template: `%s | ${shop.name}` },
  description: "1 gram gold harams, chokers, jhumkas, bangles and bridal sets at Matha Fancy, P S Park, Erode. Open all 7 days, 9.30 AM to 10.00 PM.",
  // A client preview with stand-in photographs: keep it out of search until launch.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0e0305", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${rosarivo.variable} ${hanken.variable} ${tamil.variable} antialiased`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <a href="#main" className="btn btn-gold facet fixed left-4 top-4 z-[90] -translate-y-24 focus:translate-y-0">Skip to content</a>
        <TrayProvider>
          <SmoothScroll />
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">{children}</main>
          <Footer />
        </TrayProvider>
        <Cursor />
        <Loader />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(storeSchema()).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
