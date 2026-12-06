import { redirect } from "next/navigation";
import { Brand, DemoBadge } from "../../components/Brand";
import { BottomNav, SidebarNav, SignOutButton } from "../../components/AppNav";
import { getUser, getUserId } from "../lib/data";
import { formatPhone } from "../lib/money";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const userId = await getUserId();
  if (!userId) redirect("/auth/signin");
  const user = await getUser(userId);
  if (!user) redirect("/auth/signin");

  return (
    <div className="min-h-screen lg:flex">
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-card focus:px-3 focus:py-2">
        Skip to content
      </a>

      <aside className="hidden w-[248px] shrink-0 flex-col border-r border-line bg-card px-4 py-5 lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="px-1">
          <Brand href="/dashboard" />
          <div className="mt-3">
            <DemoBadge />
          </div>
        </div>
        <SidebarNav />
        <div className="mt-auto border-t border-line pt-4">
          <p className="truncate px-3 text-[15px] font-medium text-text">{user.name || "PayHaven user"}</p>
          <p className="num px-3 text-[13px] text-muted">{formatPhone(user.number)}</p>
          <div className="mt-2">
            <SignOutButton />
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-card px-4 py-1.5 lg:hidden">
          <Brand href="/dashboard" />
          <SignOutButton compact />
        </header>
        <main id="content" className="mx-auto w-full max-w-[1040px] px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-10">
          {children}
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
