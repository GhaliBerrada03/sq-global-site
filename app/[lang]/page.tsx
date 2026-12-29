import Header from "../components/Header";
import Hero from "../components/Hero";
import Video from "../components/Video";
import Expertises from "../components/Expertises";
import Projects from "../components/Projects";
import Process from "../components/Process";
import ContactBand from "../components/ContactBand";
import BuildStory from "../components/BuildStory";
import Footer from "../components/Footer";
import { asLocale } from "../lib/i18n";
import { pageMetadata } from "../lib/metadata";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { lang } = await params;
  return pageMetadata(asLocale(lang), "home");
}

export default function Page() {
  return (
    <>
      <Header overlay />
      <main className="overflow-x-clip">
        <Hero />
        <BuildStory />
        <Expertises />
        <Video />
        <Projects showJourney={false} />
        <Process />
        <ContactBand />
      </main>
      <Footer />
    </>
  );
}
