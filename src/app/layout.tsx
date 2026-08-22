import type { Metadata } from "next";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FullSiteBackground } from "@/components/ui/HeroVideoBackground";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "QuickConsign — Buy & Sell Pre-Owned Goods",
    template: "%s | QuickConsign",
  },
  description:
    "The fastest consignment marketplace. List your pre-owned items, discover amazing deals, and connect with buyers and sellers in your community.",
  keywords: [
    "consignment",
    "marketplace",
    "buy",
    "sell",
    "pre-owned",
    "second-hand",
    "used goods",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var theme = localStorage.getItem('quickconsign-theme');
                if (!theme) {
                  theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                }
                document.documentElement.setAttribute('data-theme', theme);
              })();
            `,
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          <FullSiteBackground overlayOpacity={0.48} />
          <Header />
          <main className="page-wrapper">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
