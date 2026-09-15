"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, GraduationCap } from "lucide-react";

const orgNavItems = [
  { href: "/organization", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/organization/learners", icon: Users, label: "Sample learners" },
  { href: "/learner", icon: GraduationCap, label: "Lessons" },
];

export default function OrganizationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-background">
      <div className="mobile-container relative pb-safe">
        <aside className="m-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"><strong>Design preview.</strong> Names, activity, classes and conversations below are sample data. Account management, messaging and video sessions are not connected. <Link href="/learner" className="underline">Open the working learner app</Link>.</aside>
        {children}

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-border z-50">
          <div className="mobile-container mx-auto">
            <div className="flex justify-around items-center py-2">
              {orgNavItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/organization" &&
                    pathname.startsWith(item.href));
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex flex-col items-center py-2 px-3 transition-colors ${
                      isActive
                        ? "text-primary"
                        : "text-muted hover:text-foreground"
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
