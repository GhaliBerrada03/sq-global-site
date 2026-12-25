import Header from "../components/Header";
import Projects from "../components/Projects";
import Footer from "../components/Footer";

export const metadata = {
  title: "Nos projets | SQ Global Équipement",
  description: "Découvrez une sélection de réalisations, chantiers et conceptions 3D.",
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
