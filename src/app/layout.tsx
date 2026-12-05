import "./globals.css";
import { MARCA } from "@/lib/config";

export const metadata = { title: MARCA, description: "O site do teu negócio online em minutos." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt">
      <head><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
      <body>{children}</body>
    </html>
  );
}
