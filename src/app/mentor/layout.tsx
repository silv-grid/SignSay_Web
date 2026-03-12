"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, MessageSquare, BookOpen, User } from "lucide-react";

const mentorNavItems = [
  { href: "/mentor", icon: Home, label: "Dashboard" },
  { href: "/mentor/mentees", icon: Users, label: "Mentees" },
  { href: "/mentor/forum", icon: MessageSquare, label: "Forum" },
  { href: "/mentor/resources", icon: BookOpen, label: "Resources" },
  { href: "/mentor/profile", icon: User, label: "Profile" },
];

export default function MentorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="mobile-container relative pb-safe">
        {children}

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[var(--border)] z-50">
          <div className="mobile-container mx-auto">
            <div className="flex justify-around items-center py-2">
              {mentorNavItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/mentor" && pathname.startsWith(item.href));
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex flex-col items-center py-2 px-3 transition-colors ${
                      isActive
                        ? "text-[var(--primary)]"
                        : "text-[var(--muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                    <span className="text-[10px] mt-1 font-medium">
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
}
