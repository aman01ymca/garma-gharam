import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { StarRatingDisplay } from "@/components/ui/StarRating";
import { formatDate } from "@/lib/utils";
import { auth } from "@/lib/auth";
import { DishCard } from "@/components/DishCard";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const chef = await prisma.user.findUnique({ where: { id: params.id, role: "CHEF" }, select: { name: true, bio: true } });
  return { title: chef ? `${chef.name} — Home Chef` : "Chef Profile" };
}

export default async function ChefProfilePage({ params }: { params: { id: string } }) {
  const session = await auth();

  const res = await fetch(`${process.env.NEXTAUTH_URL}/api/chefs/${params.id}`, { cache: "no-store" });
  const json = await res.json();
  if (!json.success) notFound();

  const chef = json.data as {
    id: string; name: string; profilePhoto: string | null; bio: string | null;
    city: string | null; cuisines: string | null; fssaiNumber: string | null;
    isVerified: boolean; createdAt: string;
    avgRating: number | null; reviewCount: number;
    dishes: {
      id: string; title: string; cuisine: string; dietType: "VEG" | "NON_VEG" | "EGG";
      price: number; photo: string | null; quantityAvailable: number; quantityOrdered: number;
      avgRating: number | null; reviewCount: number;
      chef: { id: string; name: string; profilePhoto: string | null; city: string | null };
    }[];
    reviews: { id: string; rating: number; comment: string | null; createdAt: string; customer: { name: string } }[];
  };

  const cuisines: string[] = chef.cuisines ? JSON.parse(chef.cuisines) : [];

  return (
    <div className="flex flex-col min-h-screen bg-gg-bg">
      <Navbar user={session?.user ? { name: session.user.name!, email: session.user.email!, role: session.user.role || "CUSTOMER", image: session.user.image } : null} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8 w-full">
        {/* Chef header */}
        <div className="bg-white rounded-card border border-gg-border shadow-card p-6 mb-6">
          <div className="flex items-start gap-5">
            <Avatar name={chef.name} photo={chef.profilePhoto} size="xl" />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-xl font-bold text-gg-ink">{chef.name}</h1>
                {chef.fssaiNumber && (
                  <span className="text-xs bg-gg-green-tint text-gg-green px-2 py-0.5 rounded-full font-medium">✓ FSSAI</span>
                )}
                {chef.isVerified && (
                  <span className="text-xs bg-gg-sky-tint text-gg-sky px-2 py-0.5 rounded-full font-medium">✓ Verified</span>
                )}
              </div>
              {chef.city && <p className="text-sm text-gg-muted mb-2">📍 {chef.city}</p>}
              {chef.avgRating && (
                <div className="mb-2">
                  <StarRatingDisplay rating={chef.avgRating} count={chef.reviewCount} size="md" />
                </div>
              )}
              {chef.bio && <p className="text-sm text-gg-muted leading-relaxed">{chef.bio}</p>}
              {cuisines.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {cuisines.map((c) => <Badge key={c} variant="sky">{c}</Badge>)}
                </div>
              )}
              <p className="text-xs text-gg-muted mt-3">
                Member since {formatDate(chef.createdAt)}
              </p>
            </div>
          </div>
        </div>

        {/* Today's Menu */}
        <h2 className="text-lg font-bold text-gg-ink mb-4">Today&apos;s Menu</h2>
        {chef.dishes.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-card border border-gg-border">
            <p className="text-3xl mb-2">🍽️</p>
            <p className="text-gg-muted text-sm">No dishes available today</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {chef.dishes.map((dish) => (
              <DishCard key={dish.id} dish={{ ...dish, chef: { id: chef.id, name: chef.name, profilePhoto: chef.profilePhoto, city: chef.city } }} />
            ))}
          </div>
        )}

        {/* Reviews */}
        {chef.reviews.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-gg-ink mb-4">Customer Reviews</h2>
            <div className="space-y-3">
              {chef.reviews.map((r) => (
                <div key={r.id} className="bg-white rounded-card border border-gg-border p-4 shadow-card">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gg-ink">
                      {r.customer.name.split(" ")[0]} {r.customer.name.split(" ")[1]?.[0]}.
                    </span>
                    <StarRatingDisplay rating={r.rating} />
                  </div>
                  {r.comment && <p className="text-sm text-gg-muted">{r.comment}</p>}
                  <p className="text-xs text-gg-border mt-1">{formatDate(r.createdAt)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
