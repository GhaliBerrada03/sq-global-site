import "./globals.css";
import ScrollEffects from "./components/ScrollEffects";
import ThemeProvider from "./components/ThemeProvider";
import LanguageProvider from "./components/LanguageProvider";
import type { ReactNode } from "react";

export const metadata = {
  title: "SQ Global Équipement | Construction et aménagement à Marrakech",
  description: "Terrassement, construction, aménagement, équipements CHR et installations techniques à Marrakech.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className="scroll-smooth scroll-pt-24" suppressHydrationWarning>
      <body className="m-0 bg-paper font-archivo text-ink antialiased [line-height:1.55] dark:bg-[#101722] dark:text-paper">
        <ThemeProvider>
          <LanguageProvider>
            <ScrollEffects />
            {children}
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
