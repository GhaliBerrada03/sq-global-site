import Header from "../components/Header";
import Projects from "../components/Projects";
import Footer from "../components/Footer";

export const metadata = {
  title: "Réalisations et chantiers à Marrakech",
  description:
    "Parcourez les projets de SQ Global Équipement : villas, riads, piscines, chantiers et conceptions 3D réalisés à Marrakech.",
  openGraph: {
    title: "Réalisations et chantiers à Marrakech | SQ Global Équipement",
    description:
      "Villas, riads, piscines, chantiers et conceptions 3D : découvrez les projets de SQ Global Équipement.",
  },
};

export default function ProjectsPage() {
  return (
    <>
      <Header />
      <main id="top" className="overflow-hidden">
        <Projects />
      </main>
      <Footer />
    </>
  );
}
