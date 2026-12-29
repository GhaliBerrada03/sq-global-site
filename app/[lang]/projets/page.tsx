import Header from "../../components/Header";
import Projects from "../../components/Projects";
import Footer from "../../components/Footer";
import { asLocale } from "../../lib/i18n";
import { pageMetadata } from "../../lib/metadata";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { lang } = await params;
  return pageMetadata(asLocale(lang), "projects");
}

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
