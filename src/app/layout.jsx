import { Inter } from "next/font/google";
import "@/styles/globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "DarkLove • Konuşma Analizi",
  description: "TXT konuşma dosyalarını analiz et",
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr" className="dark">
      <body className={`${inter.className} bg-background text-foreground antialiased min-h-screen selection:bg-primary selection:text-primary-foreground`}>
        {children}
      </body>
    </html>
  );
}
