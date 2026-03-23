import Image from "next/image";
import { cn, getInitials } from "@/lib/utils";

interface AvatarProps {
  name: string;
  photo?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeMap = {
  sm: { container: "w-8 h-8", text: "text-xs" },
  md: { container: "w-10 h-10", text: "text-sm" },
  lg: { container: "w-14 h-14", text: "text-lg" },
  xl: { container: "w-20 h-20", text: "text-2xl" },
};

export function Avatar({ name, photo, size = "md", className }: AvatarProps) {
  const { container, text } = sizeMap[size];

  if (photo) {
    return (
      <div className={cn("relative rounded-full overflow-hidden flex-shrink-0", container, className)}>
        <Image src={photo} alt={name} fill className="object-cover" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-full flex-shrink-0 flex items-center justify-center bg-gg-sky-tint text-gg-sky font-semibold",
        container,
        text,
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
}
