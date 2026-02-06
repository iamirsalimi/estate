import Header from "@/components/layouts/Home/Header";
import TrendHouses from "@/components/layouts/Home/TrendHouses";
import Stats from '@/components/layouts/Home/Stats'
import About from "@/components/layouts/Home/About";
import TopProperties from "@/components/layouts/Home/TopProperties";
import Contact from "@/components/layouts/Home/Contact";
import FAQ from "@/components/layouts/Home/FAQ";

export default function Home() {
  return (
    <div
      className=""
    >
      <Header />
      <TrendHouses />
      <Stats />
      <About />
      <TopProperties />
      <FAQ />
      <Contact />
    </div>
  );
}
