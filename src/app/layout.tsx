import "./globals.css";
import Consentimento from "@/components/Consentimento";
import RegistarSW from "@/components/RegistarSW";
import VoltarTopo from "@/components/VoltarTopo";
import type { Metadata, Viewport } from "next";
import "@fontsource/public-sans/latin-400.css";
import "@fontsource/public-sans/latin-500.css";
import "@fontsource/public-sans/latin-600.css";
import "@fontsource/bricolage-grotesque/latin-600.css";
import "@fontsource/bricolage-grotesque/latin-700.css";
import "@fontsource/bricolage-grotesque/latin-800.css";
import "@fontsource/fraunces/latin-400.css";
import "@fontsource/fraunces/latin-500.css";
import "@fontsource/fraunces/latin-600.css";
import "@fontsource/space-grotesk/latin-600.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/sora/latin-400.css";
import "@fontsource/sora/latin-600.css";
import "@fontsource/sora/latin-700.css";
import "@fontsource/inter-tight/latin-400.css";
import "@fontsource/inter-tight/latin-600.css";
import "@fontsource/inter-tight/latin-700.css";
import "@fontsource/archivo/latin-600.css";
import "@fontsource/archivo/latin-700.css";
import "@fontsource/archivo/latin-800.css";
import { MARCA, SITE_URL } from "@/lib/config";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: MARCA,
  description: "Crie o site profissional do seu negócio em minutos. Escolha um modelo, personalize os dados e publique sem programar.",
  applicationName: MARCA,
  openGraph: {
    type: "website",
    locale: "pt_PT",
    siteName: MARCA,
    title: MARCA,
    description: "Crie o site profissional do seu negócio em minutos, sem programar.",
    url: SITE_URL,
  },
  twitter: {
    card: "summary",
    title: MARCA,
    description: "O site profissional do seu negócio, pronto em minutos.",
  },
  appleWebApp: { capable: true, title: MARCA, statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0F2A43" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: 'try{if(/(^|; )sb-[^=]*-auth-token/.test(document.cookie))document.documentElement.classList.add("sf-in")}catch(e){}' }} />
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="" />
        <link rel="preconnect" href="https://images.pexels.com" crossOrigin="" />
      </head>
      <body><Consentimento /><RegistarSW /><VoltarTopo />{children}</body>
    </html>
  );
}
