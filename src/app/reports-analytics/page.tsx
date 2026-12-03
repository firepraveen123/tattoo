"use client";

import { useEffect, useState } from "react";
import { StudioAreaChart } from "@/components/StudioAreaChart";
import { StudioShell } from "@/components/StudioShell";

interface ReportsResponse {
  summary: {
    totalCustomers: number;
    optedInCount: number;
    deliveryRate: number;
    totalFailed: number;
  };
  monthlyCustomers: { month: string; value: number; height: string }[];
  styleInterest: { label: string; count: number; pct: string; width: string }[];
  funnel: {
    sent: number;
    delivered: number;
    read: number;
    failed: number;
  };
  error?: string;
}

export default function ReportsAnalyticsPage() {
  const [data, setData] = useState<ReportsResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/reports")
      .then(async (res) => {
        const json = (await res.json()) as ReportsResponse;
        if (!res.ok) throw new Error(json.error || "Failed to load reports");
        return json;
      })
      .then((json) => {
        if (active) {
          setData(json);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load reports"
          );
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <StudioShell>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-surface border-b border-outline px-gutter-md lg:px-gutter-lg py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md min-h-[72px]">
          <div>
            <p className="font-label text-label-sm uppercase text-on-surface-variant">
              IMPRESSIVE TATTOO STUDIOZ / REPORTS &amp; ANALYTICS
            </p>
            <h1 className="font-headline text-headline-lg text-on-surface">
              Studio CRM &amp; WhatsApp Performance Reports
            </h1>
          </div>
        </header>

        <div className="flex-1 p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-lg w-full">
          {error && (
            <div className="p-3.5 rounded-md bg-warning-soft border border-outline text-warning-text font-body text-body-md">
              {error}
            </div>
          )}

          {/* 4 Summary Metric Cards */}
          <section className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-gutter-md lg:gap-gutter-lg">
            <article className="anim-scale-pop anim-delay-1 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)]">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Total Registered Customers
              </span>
              <p className="font-display text-display-sm text-on-surface mt-1 tabular-nums">
                {loading ? "—" : (data?.summary.totalCustomers ?? 0).toLocaleString()}
              </p>
            </article>
            <article className="anim-scale-pop anim-delay-2 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)]">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                WhatsApp Opted-In
              </span>
              <p className="font-display text-display-sm text-primary mt-1 tabular-nums">
                {loading ? "—" : (data?.summary.optedInCount ?? 0).toLocaleString()}
              </p>
            </article>
            <article className="anim-scale-pop anim-delay-3 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)]">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Campaign Delivery Rate
              </span>
              <p className="font-display text-display-sm text-success-text mt-1 tabular-nums">
                {loading ? "—" : `${data?.summary.deliveryRate ?? 0}%`}
              </p>
            </article>
            <article className="anim-scale-pop anim-delay-4 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)]">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Failed / Blocked Messages
              </span>
              <p className="font-display text-display-sm text-warning-text mt-1 tabular-nums">
                {loading ? "—" : data?.summary.totalFailed ?? 0}
              </p>
            </article>
          </section>

          {/* Visual Charts Row */}
          <section className="grid grid-cols-1 xl:grid-cols-2 gap-gutter-lg">
            {/* New Customers by Month */}
            <div className="anim-slide-right anim-delay-2 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col gap-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    New Customers by Month
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Live registration volume from MongoDB
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums shrink-0">
                  Total: {loading ? "—" : data?.summary.totalCustomers ?? 0} Clients
                </span>
              </div>
              <StudioAreaChart
                items={(data?.monthlyCustomers ?? []).map((m) => ({
                  month: m.month,
                  value: m.value,
                  label: String(m.value),
                }))}
                maxVal={Math.max(
                  5,
                  ...(data?.monthlyCustomers ?? []).map((m) => m.value)
                )}
                accent="primary"
              />
            </div>

            {/* Tattoo Style Interest Distribution */}
            <div className="anim-slide-left anim-delay-3 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col gap-5">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Customer Tattoo Style Interest
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  Distribution across {data?.summary.totalCustomers ?? 0}{" "}
                  MongoDB studio profiles
                </p>
              </div>
              <div className="flex flex-col gap-4">
                {(data?.styleInterest ?? []).map((s, idx) => (
                  <div key={s.label}>
                    <div className="flex justify-between mb-1">
                      <span className="font-label text-label-lg">{s.label}</span>
                      <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                        {s.count} {s.count === 1 ? "client" : "clients"} ({s.pct})
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-surface-container border border-outline rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-primary-end rounded-full anim-bar-x"
                        style={{
                          width: s.width,
                          animationDelay: `${120 + idx * 75}ms`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* WhatsApp Delivery Funnel */}
          <section className="anim-enter anim-delay-4 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)]">
            <h2 className="font-headline text-headline-md text-on-surface mb-4">
              WhatsApp Delivery Funnel (MongoDB Totals)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-md bg-surface-container border border-outline">
                <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                  1. Sent
                </span>
                <span className="font-display text-display-sm text-on-surface tabular-nums">
                  {loading ? "—" : (data?.funnel.sent ?? 0).toLocaleString()}
                </span>
              </div>
              <div className="p-4 rounded-md bg-info-soft border border-outline">
                <span className="font-label text-label-sm uppercase text-info-text block">
                  2. Delivered
                </span>
                <span className="font-display text-display-sm text-info-text tabular-nums">
                  {loading ? "—" : (data?.funnel.delivered ?? 0).toLocaleString()}
                </span>
              </div>
              <div className="p-4 rounded-md bg-success-soft border border-outline">
                <span className="font-label text-label-sm uppercase text-success-text block">
                  3. Read
                </span>
                <span className="font-display text-display-sm text-success-text tabular-nums">
                  {loading ? "—" : (data?.funnel.read ?? 0).toLocaleString()}
                </span>
              </div>
              <div className="p-4 rounded-md bg-warning-soft border border-outline">
                <span className="font-label text-label-sm uppercase text-warning-text block">
                  4. Failed
                </span>
                <span className="font-display text-display-sm text-warning-text tabular-nums">
                  {loading ? "—" : (data?.funnel.failed ?? 0).toLocaleString()}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </StudioShell>
  );
}
