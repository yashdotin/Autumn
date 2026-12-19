import Intro from "@/components/intro/Intro";
import Nav from "@/components/navigation/Nav";
import Hero from "@/components/hero/Hero";
import RoseBloom from "@/components/bloom/RoseBloom";
import Story from "@/components/story/Story";
import Gallery from "@/components/gallery/Gallery";
import BouquetAtelier from "@/components/atelier/BouquetAtelier";
import Campaigns from "@/components/editorial/Campaigns";
import Emotions from "@/components/editorial/Emotions";
import PetalWaterfall from "@/components/transitions/PetalWaterfall";
import Finale from "@/components/finale/Finale";
import Footer from "@/components/footer/Footer";

export default function Home() {
  return (
    <>
      <main>
        <Intro />
        <Nav />
        <Hero />
        <RoseBloom />
        <Story />
        <Gallery />
        <BouquetAtelier />
        <Campaigns />
        <Emotions />
        <PetalWaterfall />
        <Finale />
      </main>
      <Footer />
    </>
  );
}
