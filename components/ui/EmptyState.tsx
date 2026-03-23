import { Button } from "./Button";
import Link from "next/link";

interface EmptyStateProps {
  icon: string;
  heading: string;
  subtext: string;
  cta?: {
    label: string;
    href: string;
  };
}

export function EmptyState({ icon, heading, subtext, cta }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-gg-ink mb-2">{heading}</h3>
      <p className="text-gg-muted text-sm max-w-xs mb-6">{subtext}</p>
      {cta && (
        <Link href={cta.href}>
          <Button variant="primary">{cta.label}</Button>
        </Link>
      )}
    </div>
  );
}
