import "../globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import ScrollEffects from "../components/ScrollEffects";
import MotionEffects from "../components/MotionEffects";
import QuickActions from "../components/QuickActions";
import ThemeProvider from "../components/ThemeProvider";
import LanguageProvider from "../components/LanguageProvider";
import { COMPANY, EXPERTISES, OG_IMAGE } from "../data/site";
import { MESSAGES } from "../data/messages";
import { LOCALES, isLocale, localizePath } from "../lib/i18n";
import type { Locale } from "../lib/i18n";
import { SITE_URL } from "../lib/site-url";

type LayoutProps = {
  children: ReactNode;
  params: Promise<{ lang: string }>;
};

// Only /fr (served unprefixed via middleware) and /en exist; anything else 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  applicationName: COMPANY.name,
  creator: COMPANY.name,
  publisher: COMPANY.name,
};

function localBusinessSchema(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    name: COMPANY.name,
    url: new URL(localizePath(locale, "/"), SITE_URL).toString(),
    logo: new URL(COMPANY.logo.src, SITE_URL).toString(),
    image: new URL(OG_IMAGE.src, SITE_URL).toString(),
    description: MESSAGES[locale].metadata.home.description,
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
    knowsAbout: EXPERTISES.map(({ title }) => title[locale]),
  };
}

export default async function Layout({ children, params }: LayoutProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <html lang={lang} className="scroll-pt-24" data-scroll-behavior="smooth" suppressHydrationWarning>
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
            __html: JSON.stringify(localBusinessSchema(lang)).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className="m-0 bg-paper font-sans text-ink antialiased [line-height:1.55] dark:bg-ink-deep dark:text-paper">
        <ThemeProvider>
          <LanguageProvider locale={lang}>
            <ScrollEffects />
            <MotionEffects />
            {children}
            <QuickActions />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
