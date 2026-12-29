import Header from "../../components/Header";
import Expertises from "../../components/Expertises";
import Footer from "../../components/Footer";
import { asLocale } from "../../lib/i18n";
import { pageMetadata } from "../../lib/metadata";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { lang } = await params;
  return pageMetadata(asLocale(lang), "expertises");
}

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
