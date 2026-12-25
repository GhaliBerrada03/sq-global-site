import Header from "../components/Header";
import Contact from "../components/Contact";
import Footer from "../components/Footer";

export const metadata = {
  title: "Contact | SQ Global Équipement",
  description: "Contactez SQ Global Équipement à Marrakech pour discuter de votre projet.",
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
