"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { ArrowUpRight, House, ListOrdered, LogOut, Plus } from "lucide-react";

const ITEMS = [
  { href: "/dashboard", label: "Home", Icon: House },
  { href: "/add-money", label: "Add money", Icon: Plus },
  { href: "/send", label: "Send", Icon: ArrowUpRight },
  { href: "/transactions", label: "History", Icon: ListOrdered },
];

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

export function SidebarNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="mt-8">
      <ul className="space-y-1">
        {ITEMS.map(({ href, label, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[44px] items-center gap-3 border-l-[3px] px-3 text-[15px] font-medium transition-colors duration-150 ${
                  active ? "border-ink bg-surface text-ink" : "border-transparent text-text hover:bg-surface hover:text-ink"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="grid grid-cols-4">
        {ITEMS.map(({ href, label, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[60px] flex-col items-center justify-center gap-1 border-t-[3px] text-[12px] font-medium ${
                  active ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function SignOutButton({ compact = false }: { compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className={compact ? "btn btn-quiet px-3" : "btn btn-quiet w-full justify-start px-3"}
    >
      <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
      Sign out
    </button>
  );
}
