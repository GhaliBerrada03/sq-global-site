import Header from "../components/Header";
import Process from "../components/Process";
import Footer from "../components/Footer";

export const metadata = {
  title: "Notre méthode de construction",
  description:
    "De l’étude et du plan 3D au devis, à la réalisation et au suivi de chantier : découvrez les étapes d’un projet avec SQ Global Équipement.",
  openGraph: {
    title: "Notre méthode de construction | SQ Global Équipement",
    description:
      "Étude, devis détaillé, réalisation, suivi de chantier et livraison à Marrakech.",
  },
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
