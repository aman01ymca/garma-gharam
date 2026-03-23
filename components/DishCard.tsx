"use client";

import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { DietBadge } from "@/components/ui/Badge";
import { StarRatingDisplay } from "@/components/ui/StarRating";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/components/CartContext";

type DishCardProps = {
  dish: {
    id: string;
    title: string;
    cuisine: string;
    dietType: "VEG" | "NON_VEG" | "EGG";
    price: number;
    photo: string | null;
    quantityAvailable: number;
    quantityOrdered: number;
    avgRating: number | null;
    reviewCount: number;
    chef: {
      id: string;
      name: string;
      profilePhoto: string | null;
      city: string | null;
    };
  };
};

export function DishCard({ dish }: DishCardProps) {
  const { addItem, items } = useCart();
  const inCart = items.find((i) => i.dishId === dish.id);
  const remaining = dish.quantityAvailable - dish.quantityOrdered;
  const soldOut = remaining <= 0;

  const handleAdd = () => {
    addItem({
      dishId: dish.id,
      title: dish.title,
      price: dish.price,
      photo: dish.photo,
      chefId: dish.chef.id,
      chefName: dish.chef.name,
    });
    toast.success(`${dish.title} added to cart 🛒`);
  };

  return (
    <div className="group bg-surface-container-low rounded-[2rem] overflow-hidden flex flex-col border border-outline-variant/5 hover:border-outline-variant/20 shadow-card hover:shadow-card-lift transition-all duration-300 hover:-translate-y-1">
      {/* Photo */}
      <Link href={`/dish/${dish.id}`} className="relative block overflow-hidden flex-shrink-0">
        <div className="relative aspect-[4/3] overflow-hidden">
          {dish.photo ? (
            <Image
              src={dish.photo}
              alt={dish.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl bg-gradient-to-br from-surface-container to-surface-container-high">
              🍲
            </div>
          )}

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-card-overlay" />

          {/* Price badge — bottom right over image */}
          <div className="absolute bottom-3 right-3 z-10">
            <span className="bg-primary text-on-primary px-3 py-1.5 rounded-xl text-sm font-bold shadow-lg">
              {formatPrice(dish.price)}
            </span>
          </div>

          {/* Diet badge — top left */}
          <div className="absolute top-3 left-3 z-10">
            <DietBadge type={dish.dietType} />
          </div>

          {/* Cuisine badge — top right */}
          <div className="absolute top-3 right-3 z-10">
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider bg-surface/80 backdrop-blur-md text-on-surface border border-white/10">
              {dish.cuisine}
            </span>
          </div>

          {/* Low stock badge */}
          {!soldOut && remaining <= 3 && (
            <div className="absolute bottom-3 left-3 z-10">
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-tertiary-container text-on-tertiary-container uppercase tracking-wider">
                {remaining} left!
              </span>
            </div>
          )}

          {/* Sold out overlay */}
          {soldOut && (
            <div className="absolute inset-0 bg-surface/70 flex items-center justify-center z-10">
              <span className="text-on-surface text-sm font-semibold bg-surface-container/80 backdrop-blur-sm px-4 py-1.5 rounded-full border border-outline-variant/30">
                Sold out
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1 space-y-3">
        <div>
          <Link href={`/dish/${dish.id}`}>
            <h3 className="font-headline font-bold text-on-surface hover:text-primary transition-colors line-clamp-1 text-lg leading-tight">
              {dish.title}
            </h3>
          </Link>

          {/* Chef */}
          <Link href={`/chef/${dish.chef.id}`} className="flex items-center gap-1 mt-1 group/chef">
            <span className="text-xs text-on-surface-variant group-hover/chef:text-primary transition-colors">
              by {dish.chef.name}
            </span>
            {dish.chef.city && (
              <span className="text-xs text-on-surface-variant/40">· {dish.chef.city}</span>
            )}
          </Link>
        </div>

        {/* Rating */}
        {dish.avgRating && (
          <div className="flex items-center gap-1.5 bg-secondary-container/25 w-fit px-2 py-1 rounded-lg">
            <span className="text-secondary text-xs">★</span>
            <span className="text-sm font-bold text-secondary">{dish.avgRating.toFixed(1)}</span>
            {dish.reviewCount > 0 && (
              <span className="text-xs text-on-surface-variant">({dish.reviewCount})</span>
            )}
          </div>
        )}

        {/* Add to cart button */}
        <div className="mt-auto pt-3 border-t border-outline-variant/10">
          <button
            onClick={handleAdd}
            disabled={soldOut}
            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg transition-all ml-auto ${
              soldOut
                ? "bg-surface-container text-on-surface-variant/30 cursor-not-allowed"
                : inCart
                ? "bg-secondary-container text-secondary hover:opacity-90"
                : "bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary"
            }`}
            aria-label={soldOut ? "Sold out" : inCart ? `In cart (${inCart.quantity})` : "Add to cart"}
          >
            {soldOut ? "✕" : inCart ? `${inCart.quantity}` : "+"}
          </button>
        </div>
      </div>
    </div>
  );
}
