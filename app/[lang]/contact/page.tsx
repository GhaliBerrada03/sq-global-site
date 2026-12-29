import Header from "../../components/Header";
import ContactContent from "../../components/ContactPage";
import Footer from "../../components/Footer";
import { asLocale } from "../../lib/i18n";
import { pageMetadata } from "../../lib/metadata";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { lang } = await params;
  return pageMetadata(asLocale(lang), "contact");
}

export default function ContactPage() {
  return (
    <>
      <Header overlay />
      <main id="top" className="overflow-hidden">
        <ContactContent />
      </main>
      <Footer />
    </>
  );
}
