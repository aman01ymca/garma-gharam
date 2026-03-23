"use client";

const CUISINES = [
  "North Indian", "Biryani", "South Indian", "Bengali Fish Curry",
  "Punjabi", "Dal Makhani", "Gujarati Thali", "Kerala Sadya",
  "Street Food", "Mughlai", "Sweets & Desserts", "Rajasthani", "Hyderabadi",
];

export function CuisineMarquee() {
  const doubled = [...CUISINES, ...CUISINES];

  return (
    <div className="bg-surface-container-lowest border-y border-outline-variant/10 py-4 overflow-hidden">
      <div className="flex animate-marquee whitespace-nowrap">
        {doubled.map((cuisine, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-3 mx-6 text-sm font-label font-medium text-on-surface-variant/60 flex-shrink-0 uppercase tracking-wider"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0 inline-block opacity-70" />
            {cuisine}
          </span>
        ))}
      </div>
    </div>
  );
}
