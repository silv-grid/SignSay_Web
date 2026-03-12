"use client";

import { cn } from "@/lib/utils";
import { Home, GraduationCap, Users, Target, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const learnerNavItems: NavItem[] = [
  { href: "/learner", label: "Home", icon: Home },
  { href: "/learner/learn", label: "Learn", icon: GraduationCap },
  { href: "/learner/community", label: "Community", icon: Users },
  { href: "/learner/missions", label: "Missions", icon: Target },
  { href: "/learner/profile", label: "Profile", icon: User },
];

interface BottomNavigationProps {
  items?: NavItem[];
  className?: string;
}

export function BottomNavigation({
  items = learnerNavItems,
  className,
}: BottomNavigationProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/learner") {
      return pathname === "/learner" || pathname === "/learner/";
    }
    return pathname.startsWith(href);
  };

  return (
    <nav
      className={cn(
        "fixed bottom-0 left-0 right-0 bg-white border-t border-[var(--border)] z-50",
        className,
      )}
    >
      <div className="max-w-[430px] mx-auto">
        <div className="flex items-center justify-around py-2 px-2">
          {items.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center py-2 px-3 rounded-xl transition-all duration-200 min-w-[60px]",
                  active
                    ? "text-[var(--primary)] bg-[var(--primary)]/10"
                    : "text-[var(--muted)] hover:text-[var(--foreground)]",
                )}
              >
                <Icon
                  size={22}
                  className={cn(
                    "transition-transform duration-200",
                    active && "scale-110",
                  )}
                />
                <span
                  className={cn(
                    "text-[10px] mt-1 font-medium",
                    active && "font-semibold",
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
