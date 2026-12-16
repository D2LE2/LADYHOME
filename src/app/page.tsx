import { Header } from "@/components/ui/header";
import { Journey } from "@/components/lux/journey";
import { Residences } from "@/components/lux/residences";
import { Manifesto, ZoomGallery, Marquee, Steps, Visit, Footer } from "@/components/lux/finale";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Journey />
        <Manifesto />
        <Residences />
        <ZoomGallery />
        <Marquee />
        <Steps />
        <Visit />
      </main>
      <Footer />
    </>
  );
}
