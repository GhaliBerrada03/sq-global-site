import Header from "../components/Header";
import Expertises from "../components/Expertises";
import Footer from "../components/Footer";

export const metadata = {
  title: "Expertises | SQ Global Équipement",
  description: "Terrassement, construction, aménagement, équipements CHR et installations techniques.",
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
