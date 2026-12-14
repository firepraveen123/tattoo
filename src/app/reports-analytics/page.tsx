"use client";

import { useEffect, useState } from "react";
import { StudioAreaChart } from "@/components/StudioAreaChart";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { StudioDatePicker } from "@/components/StudioDatePicker";
import { StudioShell } from "@/components/StudioShell";

interface ReportsResponse {
  summary: {
    totalCustomers: number;
    optedInCount: number;
    deliveryRate: number;
    totalFailed: number;
    weeklyAmount: number;
    monthlyAmount: number;
    yearlyAmount: number;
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

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);
    const qs = params.toString();
    fetch(`/api/reports${qs ? `?${qs}` : ""}`)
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
  }, [fromDate, toDate]);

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
          {/* Date-Wise Filter Bar */}
          <section className="bg-surface border border-outline rounded-lg px-5 py-3.5 shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  date_range
                </span>
              </div>
              <div>
                <p className="font-label text-label-md text-on-surface">
                  Date-Wise Filter
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Filter revenue and client metrics by visit date
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="w-44">
                <StudioDatePicker
                  value={fromDate}
                  onChange={setFromDate}
                  placeholder="From date"
                  ariaLabel="From Date"
                />
              </div>
              <span className="text-on-surface-variant text-sm">→</span>
              <div className="w-44">
                <StudioDatePicker
                  value={toDate}
                  onChange={setToDate}
                  placeholder="To date"
                  ariaLabel="To Date"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const params = new URLSearchParams();
                  if (fromDate) params.set("from", fromDate);
                  if (toDate) params.set("to", toDate);
                  const qs = params.toString();
                  setLoading(true);
                  fetch(`/api/reports${qs ? `?${qs}` : ""}`)
                    .then((res) => res.json())
                    .then((json: ReportsResponse) => {
                      setData(json);
                      setLoading(false);
                    })
                    .catch(() => setLoading(false));
                }}
                className="px-4 py-2.5 rounded-md bg-gradient-to-r from-primary to-primary-end hover:opacity-95 text-on-primary font-label text-label-sm transition-colors"
              >
                Filter
              </button>
              {(fromDate || toDate) && (
                <button
                  type="button"
                  onClick={() => {
                    setFromDate("");
                    setToDate("");
                  }}
                  className="px-3.5 py-2.5 rounded-md border border-outline bg-surface-container hover:bg-surface-container-high text-on-surface font-label text-label-sm transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </section>

          {/* 4 Summary Metric Cards */}
          <section className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-gutter-md lg:gap-gutter-lg">
            <article className="anim-scale-pop anim-delay-1 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)]">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Total Registered Customers
              </span>
              <p className="font-display text-display-sm text-on-surface mt-1 tabular-nums">
                {loading ? "—" : <AnimatedNumber value={data?.summary.totalCustomers ?? 0} />}
              </p>
            </article>
            <article className="anim-scale-pop anim-delay-2 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)]">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                WhatsApp Opted-In
              </span>
              <p className="font-display text-display-sm text-primary mt-1 tabular-nums">
                {loading ? "—" : <AnimatedNumber value={data?.summary.optedInCount ?? 0} />}
              </p>
            </article>
            <article className="anim-scale-pop anim-delay-3 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)]">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Campaign Delivery Rate
              </span>
              <p className="font-display text-display-sm text-success-text mt-1 tabular-nums">
                {loading ? "—" : <AnimatedNumber value={data?.summary.deliveryRate ?? 0} suffix="%" />}
              </p>
            </article>
            <article className="anim-scale-pop anim-delay-4 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)]">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Failed / Blocked Messages
              </span>
              <p className="font-display text-display-sm text-warning-text mt-1 tabular-nums">
                {loading ? "—" : <AnimatedNumber value={data?.summary.totalFailed ?? 0} />}
              </p>
            </article>
          </section>

          {/* Weekly / Monthly / Yearly Collection Row */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md lg:gap-gutter-lg">
            <article className="bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex items-center justify-between gap-4">
              <div>
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Weekly Collection
                </span>
                <p className="font-display text-display-sm text-on-surface mt-1 tabular-nums">
                  {loading ? "—" : `₹${(data?.summary.weeklyAmount ?? 0).toLocaleString("en-IN")}`}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                  Last 7 days
                </p>
              </div>
              <div className="w-11 h-11 rounded-full bg-surface-container text-on-surface flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  calendar_view_week
                </span>
              </div>
            </article>
            <article className="bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex items-center justify-between gap-4">
              <div>
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Monthly Collection
                </span>
                <p className="font-display text-display-sm text-primary mt-1 tabular-nums">
                  {loading ? "—" : `₹${(data?.summary.monthlyAmount ?? 0).toLocaleString("en-IN")}`}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                  This month
                </p>
              </div>
              <div className="w-11 h-11 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  calendar_month
                </span>
              </div>
            </article>
            <article className="bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex items-center justify-between gap-4">
              <div>
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Yearly Collection
                </span>
                <p className="font-display text-display-sm text-success-text mt-1 tabular-nums">
                  {loading ? "—" : `₹${(data?.summary.yearlyAmount ?? 0).toLocaleString("en-IN")}`}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                  This year
                </p>
              </div>
              <div className="w-11 h-11 rounded-full bg-success-soft text-success-text flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  account_balance_wallet
                </span>
              </div>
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
