import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#041704] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-8xl font-black text-[#89d0ed]/10 leading-none mb-2">404</div>
        <div className="text-5xl mb-6">🍛</div>
        <h2 className="font-headline text-3xl font-bold text-[#cfeac8] mb-3">
          Page not found
        </h2>
        <p className="text-[#bfcab7] mb-8 text-sm leading-relaxed">
          Looks like this dish is off the menu. Let&apos;s get you back to something delicious.
        </p>
        <Link
          href="/"
          className="inline-block px-6 py-3 rounded-xl bg-gradient-to-br from-[#89d0ed] to-[#005d75] text-[#041704] font-semibold text-sm hover:opacity-90 transition-opacity"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
