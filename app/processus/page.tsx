import Header from "../components/Header";
import Process from "../components/Process";
import Footer from "../components/Footer";

export const metadata = {
  title: "Notre méthode | SQ Global Équipement",
  description: "Notre processus : étude, devis, réalisation, suivi de chantier et livraison.",
};

export default function ProcessPage() {
  return (
    <>
      <Header />
      <main id="top" className="overflow-hidden">
        <Process />
      </main>
      <Footer />
    </>
  );
}
