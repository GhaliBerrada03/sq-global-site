import Header from "../components/Header";
import Expertises from "../components/Expertises";
import Footer from "../components/Footer";

export const metadata = {
  title: "Construction, terrassement et aménagement",
  description:
    "Découvrez les expertises de SQ Global Équipement à Marrakech : terrassement, construction de bâtiments, aménagement, cuisines professionnelles et installations techniques.",
  openGraph: {
    title: "Construction, terrassement et aménagement | SQ Global Équipement",
    description:
      "Terrassement, construction, aménagement, équipements de cuisines professionnelles et installations techniques à Marrakech.",
  },
};

export default function ExpertisesPage() {
  return (
    <>
      <Header />
      <main id="top" className="overflow-hidden">
        <Expertises />
      </main>
      <Footer />
    </>
  );
}
