"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { WhatsAppChatbot } from "@/components/WhatsAppChatbot";

interface NavItem {
  href: string;
  label: string;
  icon: string;
  badge?: string;
  accent?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard", icon: "dashboard" },
  {
    href: "/customer-registration",
    label: "Customer Registration",
    icon: "person_add",
  },
  {
    href: "/customer-management",
    label: "Customer Management",
    icon: "group",
  },
  {
    href: "/whatsapp-campaigns",
    label: "WhatsApp Campaigns",
    icon: "chat",
    accent: true,
  },
  { href: "/offer-management", label: "Offer Management", icon: "sell" },
  {
    href: "/reports-analytics",
    label: "Reports & Analytics",
    icon: "bar_chart",
  },
  { href: "/admin-settings", label: "Admin Settings", icon: "settings" },
];

export function StudioShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [customerCount, setCustomerCount] = useState<number | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("studio_toast");
    if (!raw) return;
    sessionStorage.removeItem("studio_toast");
    try {
      const parsed = JSON.parse(raw) as {
        type: "success" | "error";
        title: string;
        message: string;
      };
      if (parsed.type === "error") {
        toast.error(parsed.title, { description: parsed.message });
      } else {
        toast.success(parsed.title, { description: parsed.message });
      }
    } catch {
      // ignore
    }
  }, [pathname]);

  useEffect(() => {
    let active = true;
    fetch("/api/dashboard")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { kpis?: { totalCustomers?: number } } | null) => {
        if (active && typeof data?.kpis?.totalCustomers === "number") {
          setCustomerCount(data.kpis.totalCustomers);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    sessionStorage.setItem(
      "studio_toast",
      JSON.stringify({
        type: "success",
        title: "Logged Out",
        message: "You logged out successfully.",
      })
    );
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface-container text-on-surface overflow-x-hidden">
      {/* Mobile & Tablet Sticky Header (< 1024px) */}
      <header className="lg:hidden sticky top-0 z-30 bg-surface border-b border-outline px-gutter-md py-3 flex items-center justify-between">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-9 h-9 bg-primary text-on-primary rounded-md flex items-center justify-center font-headline text-label-lg">
            INK
          </div>
          <div>
            <span className="font-title text-title-md text-on-surface block">
              IMPRESSIVE TATTOO STUDIOZ
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="inline-flex items-center justify-center w-10 h-10 bg-surface hover:bg-surface-container-high text-on-surface border border-outline rounded-md transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            menu
          </span>
        </button>
      </header>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-on-surface/25 lg:hidden"
        />
      )}

      {/* Fixed Left Sidebar (288px / w-72) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 w-72 min-h-screen bg-surface border-r border-outline flex flex-col justify-between p-5 transition-transform duration-surface-enter ease-surface-enter shrink-0 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col gap-gutter-lg">
          {/* Brand Block */}
          <div className="flex items-start justify-between gap-gutter-sm">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-gutter-sm"
            >
              <div className="w-10 h-10 bg-gradient-to-r from-primary to-primary-end text-on-primary rounded-md flex items-center justify-center font-headline text-title-md shrink-0">
                INK
              </div>
              <div className="flex flex-col">
                <span className="font-title text-title-md text-on-surface">
                  IMPRESSIVE TATTOO STUDIOZ
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 bg-surface hover:bg-surface-container-high text-on-surface border border-outline rounded-md"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          {/* Navigation Stack */}
          <nav aria-label="Primary Studio Navigation" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={
                    isActive
                      ? "flex items-center justify-between px-3 py-2.5 rounded-full bg-gradient-to-r from-primary to-primary-end text-on-primary transition-colors duration-state-change gap-2"
                      : item.accent
                        ? "flex items-center justify-between px-3 py-2.5 rounded-full text-on-surface hover:bg-primary-container hover:text-on-primary-container transition-colors duration-state-change gap-2"
                        : "flex items-center justify-between px-3 py-2.5 rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors duration-state-change gap-2"
                  }
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`material-symbols-outlined text-[20px] shrink-0 ${
                        !isActive && item.accent ? "text-primary" : ""
                      }`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="font-label text-label-lg whitespace-nowrap truncate">
                      {item.label}
                    </span>
                  </span>
                  {(item.href === "/customer-management" &&
                    customerCount !== null) ||
                  item.badge ? (
                    <span
                      className={`font-label text-label-sm px-2 py-0.5 rounded-full tabular-nums shrink-0 ${
                        isActive
                          ? "bg-white/20 text-on-primary"
                          : "bg-surface-container-high text-on-surface"
                      }`}
                    >
                      {item.href === "/customer-management" &&
                      customerCount !== null
                        ? customerCount.toLocaleString()
                        : item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile Card */}
        <div className="pt-gutter-lg border-t border-outline mt-gutter-lg">
          <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-surface-container border border-outline">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-on-surface text-surface flex items-center justify-center font-headline text-label-lg shrink-0">
                AD
              </div>
              <div className="min-w-0">
                <p className="font-label text-label-lg text-on-surface truncate">
                  Studio Owner (Admin)
                </p>
                <p className="font-mono text-mono-md text-on-surface-variant truncate">
                  admin@tattoo.com
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="p-2 rounded-md hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors duration-state-change shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                logout
              </span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Canvas */}
      <main className="flex-1 min-w-0 pb-20">{children}</main>

      {/* Floating WhatsApp Studio Chatbot */}
      <WhatsAppChatbot />
    </div>
  );
}

