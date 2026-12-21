"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AtelierHero } from "@/components/AtelierHero";
import { StudioAreaChart } from "@/components/StudioAreaChart";
import { StudioShell } from "@/components/StudioShell";

interface DashboardResponse {
  kpis: {
    totalCustomers: number;
    newThisMonth: number;
    optedInCount: number;
    totalCampaigns: number;
    avgDeliveryRate: number;
    todayAmount: number;
  };
  registrationSeries: {
    month: string;
    value: number;
    amount?: number;
    max: number;
    label: string;
  }[];
  styleBreakdown: {
    label: string;
    count: number;
    pct: number;
  }[];
  recentCustomers: {
    id: string;
    code: string;
    name: string;
    firstVisit: string;
    style: string;
    consent: string;
  }[];
  recentCampaigns: {
    id: string;
    title: string;
    createdAt: string;
    sent: number;
    delivered: number;
    read: number;
    failed: number;
  }[];
  error?: string;
}

const STYLE_COLORS = [
  "bg-primary",
  "bg-on-surface",
  "bg-on-surface-variant",
  "bg-success",
];

export default function AdminDashboardPage() {
  const [chartMode, setChartMode] = useState<"registrations" | "delivery" | "amount">(
    "registrations"
  );
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [barsReady, setBarsReady] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/dashboard")
      .then(async (res) => {
        const json = (await res.json()) as DashboardResponse;
        if (!res.ok) throw new Error(json.error || "Failed to load dashboard");
        return json;
      })
      .then((json) => {
        if (active) {
          setData(json);
          setError("");
          setLoading(false);
          window.setTimeout(() => setBarsReady(true), 80);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to connect to MongoDB"
          );
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const kpis = data?.kpis;
  const chartItems =
    chartMode === "registrations"
      ? data?.registrationSeries ?? []
      : chartMode === "amount"
      ? (data?.registrationSeries ?? []).map((m) => ({
          month: m.month,
          value: m.amount ?? 0,
          max: 10000,
          label: `₹${(m.amount ?? 0).toLocaleString("en-IN")}`,
        }))
      : (data?.registrationSeries ?? []).map((m) => ({
          month: m.month,
          value: kpis?.avgDeliveryRate ?? 0,
          max: 100,
          label: `${kpis?.avgDeliveryRate ?? 0}%`,
        }));

  return (
    <StudioShell>
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Context Header */}
        <header className="bg-surface border-b border-outline px-gutter-md lg:px-gutter-lg py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md min-h-[72px]">
          <div>
            <p className="font-label text-label-sm uppercase text-on-surface-variant">
              IMPRESSIVE TATTOO STUDIOZ / DASHBOARD
            </p>
            <h1 className="font-headline text-headline-lg text-on-surface">
              Studio Dashboard
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                new Audio("/welcome.mp3").play().catch(() => {});
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-surface hover:bg-surface-container-high text-on-surface border border-outline rounded-md font-label text-label-md transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                volume_up
              </span>
              <span>Welcome Audio</span>
            </button>

            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-success-soft border border-outline text-success-text">
              <span className="font-label text-label-sm uppercase">Today&apos;s Collection</span>
              <span className="font-mono text-mono-md font-bold tabular-nums">
                ₹{(kpis?.todayAmount ?? 0).toLocaleString("en-IN")}
              </span>
            </div>

            <Link
              href="/customer-registration"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-surface hover:bg-surface-container-high text-on-surface border border-outline rounded-md transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span className="font-label text-label-lg">New Client</span>
            </Link>

            <Link
              href="/whatsapp-campaigns"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-end hover:opacity-95 text-on-primary rounded-md transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                campaign
              </span>
              <span className="font-label text-label-lg">
                Launch WhatsApp Blast
              </span>
            </Link>

            <div className="inline-flex items-center gap-2.5 pl-2 pr-1.5 py-1.5 rounded-md bg-surface-container border border-outline">
              <img
                src="/logo.jpg"
                alt="Vijay"
                className="w-7 h-7 rounded-full object-cover border border-outline shrink-0"
              />
              <span className="font-label text-label-md text-on-surface">
                Vijay
              </span>
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(true)}
                title="Sign out"
                aria-label="Sign out"
                className="p-1.5 rounded hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  logout
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md lg:gap-gutter-lg w-full">
          {/* Section 1: Full-Bleed Atelier Video & Kinetic Typography Hero */}
          <AtelierHero />

          {/* Section 2: Bento Analytics Row */}
          <section
            aria-label="Analytics and Style Breakdown"
            className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-md lg:gap-gutter-lg items-stretch"
          >
            {/* Left 7 Cols */}
            <div className="xl:col-span-7 anim-slide-right anim-delay-1 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col justify-between">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Studio Growth &amp; Delivery
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {chartMode === "registrations"
                      ? "6-month client registrations from MongoDB"
                      : "WhatsApp Cloud API delivery rate across campaigns"}
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Chart Metric Toggle"
                  className="inline-flex items-center p-1 bg-surface-container border border-outline rounded-full self-start shrink-0"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={chartMode === "registrations"}
                    onClick={() => setChartMode("registrations")}
                    className={
                      chartMode === "registrations"
                        ? "px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm whitespace-nowrap transition-colors duration-state-change"
                        : "px-3.5 py-1.5 rounded-full text-on-surface-variant hover:text-on-surface font-label text-label-sm whitespace-nowrap transition-colors duration-state-change"
                    }
                  >
                    Registrations
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={chartMode === "delivery"}
                    onClick={() => setChartMode("delivery")}
                    className={
                      chartMode === "delivery"
                        ? "px-3.5 py-1.5 rounded-full bg-success text-on-success font-label text-label-sm whitespace-nowrap transition-colors duration-state-change"
                        : "px-3.5 py-1.5 rounded-full text-on-surface-variant hover:text-on-surface font-label text-label-sm whitespace-nowrap transition-colors duration-state-change"
                    }
                  >
                    Delivery %
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={chartMode === "amount"}
                    onClick={() => setChartMode("amount")}
                    className={
                      chartMode === "amount"
                        ? "px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm whitespace-nowrap transition-colors duration-state-change"
                        : "px-3.5 py-1.5 rounded-full text-on-surface-variant hover:text-on-surface font-label text-label-sm whitespace-nowrap transition-colors duration-state-change"
                    }
                  >
                    Amount (₹)
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="h-48 flex flex-col justify-end gap-3 animate-pulse pt-4">
                  <div className="flex items-end justify-between gap-3 h-36 px-2">
                    <div className="w-full h-10 bg-surface-container-high rounded" />
                    <div className="w-full h-16 bg-surface-container-high rounded" />
                    <div className="w-full h-12 bg-surface-container-high rounded" />
                    <div className="w-full h-24 bg-surface-container-high rounded" />
                    <div className="w-full h-20 bg-surface-container-high rounded" />
                    <div className="w-full h-32 bg-surface-container-high rounded" />
                  </div>
                  <div className="h-3 w-full bg-surface-container-high rounded" />
                </div>
              ) : chartItems.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-body-md text-on-surface-variant">
                  No registration data yet.
                </div>
              ) : (
                <StudioAreaChart
                  items={chartItems.map((item) => ({
                    month: item.month,
                    value: item.value,
                    label: item.label,
                  }))}
                  maxVal={
                    chartMode === "delivery"
                      ? 100
                      : Math.max(5, ...chartItems.map((i) => i.value))
                  }
                  accent={chartMode === "delivery" ? "success" : "primary"}
                />
              )}
            </div>

            {/* Right 5 Cols */}
            <div className="xl:col-span-5 anim-slide-left anim-delay-2 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col justify-between gap-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Audience by Tattoo Style
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Live breakdown across {kpis?.totalCustomers ?? 0} profiles
                  </p>
                </div>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full font-label text-label-sm bg-success-soft text-success-text whitespace-nowrap shrink-0">
                  Live MongoDB
                </span>
              </div>

              <div className="flex flex-col gap-4">
                {loading ? (
                  <div className="flex flex-col gap-4 animate-pulse">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="flex flex-col gap-2">
                        <div className="flex justify-between">
                          <div className="h-3.5 w-24 bg-surface-container-high rounded" />
                          <div className="h-3.5 w-14 bg-surface-container-high rounded" />
                        </div>
                        <div className="w-full h-2.5 bg-surface-container-high rounded-full" />
                      </div>
                    ))}
                  </div>
                ) : (data?.styleBreakdown ?? []).length === 0 ? (
                  <p className="font-body text-body-md text-on-surface-variant">
                    {loading ? "Loading style breakdown..." : "No customer styles recorded yet."}
                  </p>
                ) : (
                  (data?.styleBreakdown ?? []).map((s, idx) => (
                    <div key={s.label} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-label text-label-lg text-on-surface">
                          {s.label}
                        </span>
                        <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                          {s.count} ({s.pct}%)
                        </span>
                      </div>
                        <div className="w-full h-2.5 bg-surface-container border border-outline rounded-full overflow-hidden">
                          <div
                            className={`h-full ${STYLE_COLORS[idx % STYLE_COLORS.length]} rounded-full transition-all duration-1000 ease-out`}
                            style={{
                              width: barsReady ? `${Math.max(10, s.pct)}%` : "0%",
                              transitionDelay: `${100 + idx * 100}ms`,
                            }}
                          />
                        </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          {/* Section 3: Bottom Editorial Feed Row */}
          <section
            aria-label="Recent Clients and Campaigns"
            className="grid grid-cols-1 2xl:grid-cols-2 gap-gutter-md lg:gap-gutter-lg items-stretch"
          >
            {/* Recent Walk-ins & Bookings */}
            <div className="anim-enter anim-delay-3 bg-surface border border-outline rounded-lg overflow-hidden shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col">
              <div className="px-gutter-lg py-4 border-b border-outline flex items-center justify-between gap-4">
                <h2 className="font-headline text-headline-md text-on-surface">
                  Recent Walk-ins &amp; Bookings
                </h2>
                <Link
                  href="/customer-management"
                  className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:text-primary-hover whitespace-nowrap shrink-0 transition-colors duration-state-change"
                >
                  <span>Directory</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
              </div>
              <div className="divide-y divide-outline">
                {(data?.recentCustomers ?? []).length === 0 ? (
                  <p className="px-gutter-lg py-6 font-body text-body-md text-on-surface-variant">
                    {loading ? "Loading recent clients..." : "No customers registered yet."}
                  </p>
                ) : (
                  (data?.recentCustomers ?? []).map((c, idx) => (
                    <div
                      key={c.id}
                      style={{ animationDelay: `${280 + idx * 70}ms` }}
                      className="anim-row px-gutter-lg py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-surface-container transition-colors duration-state-change"
                    >
                      <div className="min-w-0">
                        <p className="font-body text-body-lg text-on-surface">
                          {c.name}
                        </p>
                        <p className="font-mono text-mono-md text-on-surface-variant">
                          {c.code} · {c.firstVisit}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2.5 py-0.5 rounded-full font-label text-label-sm bg-surface-container-high text-on-surface">
                          {c.style}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                            c.consent === "Opted-In"
                              ? "bg-success-soft text-success-text"
                              : "bg-warning-soft text-warning-text"
                          }`}
                        >
                          {c.consent}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Recent WhatsApp Campaigns */}
            <div className="anim-enter anim-delay-4 bg-surface border border-outline rounded-lg overflow-hidden shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col">
              <div className="px-gutter-lg py-4 border-b border-outline flex items-center justify-between gap-4">
                <h2 className="font-headline text-headline-md text-on-surface">
                  Recent WhatsApp Campaigns
                </h2>
                <Link
                  href="/whatsapp-campaigns"
                  className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:text-primary-hover whitespace-nowrap shrink-0 transition-colors duration-state-change"
                >
                  <span>Open Composer</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
              </div>
              <div className="divide-y divide-outline">
                {(data?.recentCampaigns ?? []).length === 0 ? (
                  <p className="px-gutter-lg py-6 font-body text-body-md text-on-surface-variant">
                    {loading ? "Loading campaigns..." : "No campaigns sent yet."}
                  </p>
                ) : (
                  (data?.recentCampaigns ?? []).map((c, idx) => (
                    <div
                      key={c.id}
                      style={{ animationDelay: `${340 + idx * 70}ms` }}
                      className="anim-row px-gutter-lg py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-surface-container transition-colors duration-state-change"
                    >
                      <div>
                        <p className="font-body text-body-lg text-on-surface">
                          {c.title}
                        </p>
                        <p className="font-label text-label-sm text-on-surface-variant tabular-nums">
                          {c.createdAt ? new Date(c.createdAt).toLocaleString() : ""}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <span className="px-2.5 py-0.5 rounded-full font-label text-label-sm bg-surface-container-high text-on-surface tabular-nums">
                          {c.sent} Sent
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full font-label text-label-sm bg-info-soft text-info-text tabular-nums">
                          {c.delivered} Deliv
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full font-label text-label-sm bg-success-soft text-success-text tabular-nums">
                          {c.read} Read
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
      {showLogoutConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-[2px] p-4"
        >
          <div className="w-full max-w-sm rounded-lg bg-surface border border-outline p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-warning-soft text-warning-text flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  logout
                </span>
              </div>
              <div>
                <h2
                  id="logout-dialog-title"
                  className="font-title text-title-md text-on-surface"
                >
                  Sign Out
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Are you sure you want to log out?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="px-4 py-2 rounded-md border border-outline bg-surface hover:bg-surface-container-high text-on-surface font-label text-label-md transition-colors duration-state-change"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await fetch("/api/auth/logout", { method: "POST" });
                  window.location.href = "/login";
                }}
                className="px-4 py-2 rounded-md bg-gradient-to-r from-primary to-primary-end hover:opacity-95 text-on-primary font-label text-label-md transition-colors duration-state-change"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </StudioShell>
  );
}
