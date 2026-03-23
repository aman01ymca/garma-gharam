import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-surface-container-lowest border-t border-outline-variant/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="mb-3">
              <img src="/logo.svg" alt="Garma Gharam" className="h-12 w-auto" />
            </div>
            <p className="text-xs text-on-surface-variant/50 leading-relaxed">
              गरमा घरम — गर्म और घर से
              <br />
              Hot &amp; served from home.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-label font-bold text-on-surface-variant/60 uppercase tracking-widest mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5">
              {[
                { href: "/browse",   label: "Browse Dishes" },
                { href: "/about",    label: "About Us" },
                { href: "/register", label: "Become a Chef" },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-xs text-on-surface-variant/50 hover:text-on-surface transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-label font-bold text-on-surface-variant/60 uppercase tracking-widest mb-4">
              Account
            </h4>
            <ul className="space-y-2.5">
              {[
                { href: "/login",    label: "Login" },
                { href: "/register", label: "Register" },
                { href: "/orders",   label: "My Orders" },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-xs text-on-surface-variant/50 hover:text-on-surface transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-label font-bold text-on-surface-variant/60 uppercase tracking-widest mb-4">
              Legal
            </h4>
            <ul className="space-y-2.5">
              {["Privacy Policy", "Terms of Service", "Cookie Policy"].map((label) => (
                <li key={label}>
                  <span className="text-xs text-on-surface-variant/30 cursor-default">
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-outline-variant/10 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-on-surface-variant/30">
            © {new Date().getFullYear()} Garma Gharam. Built with ❤️ for home chefs.
          </p>
          <p className="text-xs text-primary/50">
            Real food. Real homes. Real love.
          </p>
        </div>
      </div>
    </footer>
  );
}
