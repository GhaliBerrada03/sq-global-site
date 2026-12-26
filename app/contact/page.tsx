import Header from "../components/Header";
import Contact from "../components/Contact";
import Footer from "../components/Footer";

export const metadata = {
  title: "Contact et devis à Marrakech",
  description:
    "Contactez SQ Global Équipement à Marrakech pour un devis en construction, rénovation ou aménagement. Échangez avec notre équipe sur votre projet.",
  openGraph: {
    title: "Contact et devis à Marrakech | SQ Global Équipement",
    description:
      "Contactez SQ Global Équipement à Marrakech pour un devis en construction, rénovation ou aménagement.",
  },
};

export default function ContactPage() {
  return (
    <>
      <Header />
      <main id="top" className="overflow-hidden">
        <Contact />
      </main>
      <Footer />
    </>
  );
}
