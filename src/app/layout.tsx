import "./globals.css";
import RefCapture from "@/components/RefCapture";
import { MARCA } from "@/lib/config";

export const metadata = { title: MARCA, description: "O site do teu negócio online em minutos." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt">
      <head><meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Fraunces:wght@500;600;700&family=Public+Sans:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet" /></head>
      <body><RefCapture />{children}</body>
    </html>
  );
}
