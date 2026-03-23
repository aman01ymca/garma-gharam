import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { CuisineMarquee } from "@/components/home/CuisineMarquee";
import { HowItWorks } from "@/components/home/HowItWorks";
import { StatsStrip } from "@/components/home/StatsStrip";
import { ChefCTA } from "@/components/home/ChefCTA";
import { auth } from "@/lib/auth";

export default async function HomePage() {
  const session = await auth();

  const user = session?.user
    ? {
        name: session.user.name ?? "",
        email: session.user.email ?? "",
        role: session.user.role ?? "CUSTOMER",
        image: session.user.image,
      }
    : null;

  return (
    <div className="flex flex-col min-h-screen bg-gg-navy">
      {/* Navbar overlays the hero — transparent until scrolled */}
      <div className="absolute top-0 left-0 right-0 z-50">
        <Navbar user={user} />
      </div>

      {/* Hero carousel — full screen */}
      <HeroCarousel />

      {/* Scrolling cuisine ticker */}
      <CuisineMarquee />

      {/* How it works — dark section with scroll reveal */}
      <HowItWorks />

      {/* Stats strip */}
      <StatsStrip />

      {/* Chef CTA — green section */}
      <ChefCTA />

      <Footer />
    </div>
  );
}
