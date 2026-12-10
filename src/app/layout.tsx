import "./globals.css";
import Consentimento from "@/components/Consentimento";
import "@fontsource/public-sans/latin-400.css";
import "@fontsource/public-sans/latin-500.css";
import "@fontsource/public-sans/latin-600.css";
import "@fontsource/bricolage-grotesque/latin-600.css";
import "@fontsource/bricolage-grotesque/latin-700.css";
import "@fontsource/bricolage-grotesque/latin-800.css";
import "@fontsource/fraunces/latin-600.css";
import "@fontsource/space-grotesk/latin-600.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/sora/latin-400.css";
import "@fontsource/sora/latin-600.css";
import "@fontsource/inter-tight/latin-400.css";
import "@fontsource/inter-tight/latin-600.css";
import "@fontsource/archivo/latin-600.css";
import "@fontsource/archivo/latin-800.css";
import { MARCA } from "@/lib/config";

export const metadata = { title: MARCA, description: "O site do teu negócio online em minutos." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script dangerouslySetInnerHTML={{ __html: 'try{if(/(^|; )sb-[^=]*-auth-token/.test(document.cookie))document.documentElement.classList.add("sf-in")}catch(e){}' }} />
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="" />
      </head>
      <body><Consentimento />{children}</body>
    </html>
  );
}
