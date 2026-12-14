"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useState } from "react";

const nav = [
  { href: "/", label: "نعملوحة القيادة", icon: "📊" },
  { href: "/rides", label: "الرحلات", icon: "🚗" },
  { href: "/users", label: "المستخدمون", icon: "👥" },
  { href: "/verifications", label: "التوثيق", icon: "✅" },
  { href: "/payments", label: "المدفوعات", icon: "💳" },
  { href: "/promos", label: "أكواد العرض", icon: "🎟️" },
  { href: "/ratings", label: "التقييمات", icon: "⭐" },
  { href: "/settings", label: "الإعدادات", icon: "⚙️" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  }

  return (
    <aside className="w-56 border-r border-border bg-muted/30 flex flex-col">
      <div className="p-4 border-b border-border">
        <h1 className="font-semibold text-lg">Rydex Admin</h1>
        <p className="text-xs text-muted-foreground">v0.2</p>
      </div>
      <nav className="p-2 flex-1 space-y-1">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
              pathname === item.href
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <span>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-border space-y-2">
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
        >
          <span>🚪</span>
          {loggingOut ? "جاري الخروج..." : "خروج"}
        </button>
        <p className="text-xs text-muted-foreground">
          API: {process.env.NEXT_PUBLIC_RIDE_API_URL ? "connected" : "localhost"}
        </p>
      </div>
    </aside>
  );
}
