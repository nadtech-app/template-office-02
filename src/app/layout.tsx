import Script from "next/script";
import type { Metadata } from "next";
import site from "@/data/site.json";
import { Header } from "@/components/sites/buffmaker3d/Header";
import { Footer } from "@/components/sites/buffmaker3d/Footer";
import { FloatingControls } from "@/components/sites/buffmaker3d/FloatingControls";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: site.title, template: "%s | " + site.title },
  description: "Máy in 3D, máy quét 3D, vật liệu và dịch vụ thiết kế 3D.",
  icons: { icon: site.favicon },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" /><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600;700;800&display=swap" /><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css" crossOrigin="anonymous" referrerPolicy="no-referrer" /><link rel="stylesheet" href="/fa-icon-size.css" /></head>
      <body suppressHydrationWarning>
        <script src="/demo-form.js" async />
        <Header />
        <main>{children}</main>
        <Footer />
        <FloatingControls />
        <Script src="/gsap-fx.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
