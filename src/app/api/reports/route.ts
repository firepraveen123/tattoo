import { NextResponse } from "next/server";
import { getMongoDb } from "@/lib/mongo";

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export async function GET(request: Request) {
  try {
    const db = await getMongoDb();
    if (!db) {
      return NextResponse.json(
        { error: "MongoDB not connected — set MONGODB_URI in .env" },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);
    const fromDate = (searchParams.get("from") || "").trim();
    const toDate = (searchParams.get("to") || "").trim();

    const [allCustomers, campaigns] = await Promise.all([
      db.collection("customers").find({}).toArray(),
      db.collection("campaigns").find({}).toArray(),
    ]);

    const customers = allCustomers.filter((c) => {
      const visit = String(c.firstVisit || "").slice(0, 10);
      if (fromDate && (!visit || visit < fromDate)) return false;
      if (toDate && (!visit || visit > toDate)) return false;
      return true;
    });

    const totalCustomers = customers.length;
    const totalSent = campaigns.reduce((s, c) => s + Number(c.sent || 0), 0);
    const totalDelivered = campaigns.reduce(
      (s, c) => s + Number(c.delivered || 0),
      0
    );
    const totalRead = campaigns.reduce((s, c) => s + Number(c.read || 0), 0);
    const totalFailed = campaigns.reduce(
      (s, c) => s + Number(c.failed || 0),
      0
    );
    const deliveryRate =
      totalSent > 0 ? Number(((totalDelivered / totalSent) * 100).toFixed(1)) : 0;

    // 6-month customer counts
    const now = new Date();
    const monthBuckets = new Map<string, number>();
    const orderedMonths: { key: string; month: string }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      orderedMonths.push({ key, month: MONTH_LABELS[d.getMonth()] });
      monthBuckets.set(key, 0);
    }
    for (const c of customers) {
      const key = String(c.firstVisit || "").slice(0, 7);
      if (monthBuckets.has(key)) {
        monthBuckets.set(key, (monthBuckets.get(key) || 0) + 1);
      }
    }
    const maxVal = Math.max(1, ...Array.from(monthBuckets.values()));
    const monthlyCustomers = orderedMonths.map(({ key, month }) => {
      const value = monthBuckets.get(key) || 0;
      const heightPct = Math.max(8, Math.round((value / maxVal) * 92));
      return { month, value, height: `${heightPct}%` };
    });

    // Style interest
    const styleCounts = new Map<string, number>();
    for (const c of customers) {
      const st = String(c.style || "Other");
      styleCounts.set(st, (styleCounts.get(st) || 0) + 1);
    }
    const styleInterest = Array.from(styleCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([label, count]) => {
        const pctNum =
          totalCustomers > 0 ? Math.round((count / totalCustomers) * 100) : 0;
        return {
          label,
          count,
          pct: `${pctNum}%`,
          width: `${Math.max(8, pctNum)}%`,
        };
      });

    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 7);
    const currentYear = String(today.getFullYear());
    const currentMonth = `${currentYear}-${String(today.getMonth() + 1).padStart(2, "0")}`;

    let weeklyAmount = 0;
    let monthlyAmount = 0;
    let yearlyAmount = 0;
    for (const c of customers) {
      const amt = Number(c.amount) || 0;
      const visit = String(c.firstVisit || "").slice(0, 10);
      if (!visit) continue;
      if (visit.startsWith(currentYear)) yearlyAmount += amt;
      if (visit.startsWith(currentMonth)) monthlyAmount += amt;
      const visitDate = new Date(`${visit}T00:00:00`);
      if (!Number.isNaN(visitDate.getTime()) && visitDate >= weekAgo && visitDate <= today) {
        weeklyAmount += amt;
      }
    }

    return NextResponse.json({
      summary: {
        totalCustomers,
        optedInCount: customers.filter((c) => c.consent === "Opted-In").length,
        deliveryRate,
        totalFailed,
        weeklyAmount,
        monthlyAmount,
        yearlyAmount,
      },
      monthlyCustomers,
      styleInterest,
      funnel: {
        sent: totalSent,
        delivered: totalDelivered,
        read: totalRead,
        failed: totalFailed,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to compute reports",
      },
      { status: 500 }
    );
  }
}
