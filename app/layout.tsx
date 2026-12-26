import "./globals.css";
import ScrollEffects from "./components/ScrollEffects";
import ThemeProvider from "./components/ThemeProvider";
import LanguageProvider from "./components/LanguageProvider";
import { COMPANY, EXPERTISES } from "./data/site";
import type { ReactNode } from "react";

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "GeneralContractor",
  name: COMPANY.name,
  description:
    "Construction, terrassement, aménagement intérieur et extérieur, équipements CHR et installations techniques à Marrakech.",
  address: {
    "@type": "PostalAddress",
    streetAddress: COMPANY.address,
    addressLocality: COMPANY.location,
    addressCountry: "MA",
  },
  telephone: COMPANY.phone,
  email: COMPANY.emails,
  areaServed: {
    "@type": "City",
    name: COMPANY.location,
  },
  knowsAbout: EXPERTISES.map(({ title }) => title),
};

export const metadata = {
  title: {
    default: "SQ Global Équipement | Construction à Marrakech",
    template: "%s | SQ Global Équipement",
  },
  description:
    "Construction, terrassement, aménagement et équipements CHR à Marrakech. SQ Global Équipement vous accompagne de l’étude à la livraison.",
  applicationName: COMPANY.name,
  creator: COMPANY.name,
  publisher: COMPANY.name,
  icons: {
    icon: "/icon.png",
  },
  openGraph: {
    type: "website",
    locale: "fr_MA",
    siteName: COMPANY.name,
    title: "SQ Global Équipement | Construction à Marrakech",
    description:
      "Construction, terrassement, aménagement et équipements CHR à Marrakech. De l’étude à la livraison.",
  },
  twitter: {
    card: "summary",
    title: "SQ Global Équipement | Construction à Marrakech",
    description:
      "Construction, terrassement, aménagement et équipements CHR à Marrakech.",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className="scroll-pt-24" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('reveal-enabled')}}catch(e){}",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessSchema).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className="m-0 bg-paper font-sans text-ink antialiased [line-height:1.55] dark:bg-ink-deep dark:text-paper">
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
