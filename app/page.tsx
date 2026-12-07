import { FeaturesSection } from "@/components/FeaturesSection";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Navbar } from "@/components/Navbar";
import { ReviewWorkspace } from "@/components/ReviewWorkspace";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#060913]">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <ReviewWorkspace />
        <FeaturesSection />
      </main>
      <Footer />
    </div>
  );
}
