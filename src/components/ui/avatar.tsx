import { cn } from "@/lib/utils";
import { User } from "lucide-react";

interface AvatarProps {
  src?: string | null;
  alt?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  fallback?: string;
}

export function Avatar({
  src,
  alt = "Avatar",
  size = "md",
  className,
  fallback,
}: AvatarProps) {
  const sizes = {
    sm: "w-8 h-8 text-xs",
    md: "w-11 h-11 text-sm",
    lg: "w-16 h-16 text-xl",
    xl: "w-24 h-24 text-3xl",
  };

  const iconSizes = {
    sm: 14,
    md: 18,
    lg: 28,
    xl: 40,
  };

  if (!src) {
    return (
      <div
        className={cn(
          "rounded-full bg-linear-to-br from-primary to-primary-light flex items-center justify-center shadow-soft",
          sizes[size],
          className,
        )}
      >
        {fallback ? (
          <span className="font-bold text-white">
            {fallback.charAt(0).toUpperCase()}
          </span>
        ) : (
          <User size={iconSizes[size]} className="text-white" />
        )}
      </div>
    );
  }

  return (
    // Arbitrary user-provided avatar URLs remain plain images; no remote optimizer allowlist.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={cn(
        "rounded-full object-cover shadow-soft",
        sizes[size],
        className,
      )}
    />
  );
}
