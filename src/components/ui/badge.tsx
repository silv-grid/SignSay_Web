import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "default"
    | "primary"
    | "secondary"
    | "success"
    | "warning"
    | "muted"
    | "outline"
    | "destructive";
  size?: "sm" | "md";
}

export function Badge({
  className,
  variant = "default",
  size = "sm",
  children,
  ...props
}: BadgeProps) {
  const variants = {
    default: "bg-surface text-foreground",
    primary: "bg-primary text-white",
    secondary: "bg-secondary text-foreground",
    success:
      "bg-[var(--success)]/10 text-[var(--success)] border border-[var(--success)]/20",
    warning:
      "bg-[var(--warning)]/10 text-[var(--warning)] border border-[var(--warning)]/20",
    destructive: "bg-red-100 text-red-600 border border-red-200",
    muted: "bg-surface text-muted",
    outline: "border border-border text-foreground",
  };

  const sizes = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-3 py-1 text-sm",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center font-medium rounded-full",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
