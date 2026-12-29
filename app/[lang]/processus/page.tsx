import Header from "../../components/Header";
import Process from "../../components/Process";
import Footer from "../../components/Footer";
import { asLocale } from "../../lib/i18n";
import { pageMetadata } from "../../lib/metadata";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { lang } = await params;
  return pageMetadata(asLocale(lang), "process");
}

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
