import Header from "./components/Header";
import Hero from "./components/Hero";
import Video from "./components/Video";
import Expertises from "./components/Expertises";
import Projects from "./components/Projects";
import Process from "./components/Process";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

export default function Page() {
  return (
    <>
      <Header />
      <main className="overflow-hidden">
        <Hero />
        <Video />
        <Expertises />
        <Projects />
        <Process />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
