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

export async function GET() {
  try {
    const db = await getMongoDb();
    if (!db) {
      return NextResponse.json(
        { error: "MongoDB not connected — set MONGODB_URI in .env" },
        { status: 503 }
      );
    }

    const customersCol = db.collection("customers");
    const campaignsCol = db.collection("campaigns");

    const [allCustomers, allCampaigns] = await Promise.all([
      customersCol.find({}).sort({ firstVisit: -1, _id: -1 }).toArray(),
      campaignsCol.find({}).sort({ createdAt: -1, _id: -1 }).toArray(),
    ]);

    const totalCustomers = allCustomers.length;
    const optedInCount = allCustomers.filter(
      (c) => c.consent === "Opted-In"
    ).length;

    const currentMonthPrefix = new Date().toISOString().slice(0, 7);
    const newThisMonth = allCustomers.filter((c) =>
      String(c.firstVisit || "").startsWith(currentMonthPrefix)
    ).length;

    const totalCampaigns = allCampaigns.length;
    const totalSent = allCampaigns.reduce(
      (sum, c) => sum + Number(c.sent || 0),
      0
    );
    const totalDelivered = allCampaigns.reduce(
      (sum, c) => sum + Number(c.delivered || 0),
      0
    );
    const avgDeliveryRate =
      totalSent > 0 ? Number(((totalDelivered / totalSent) * 100).toFixed(1)) : 0;

    // Style breakdown
    const styleCounts = new Map<string, number>();
    for (const c of allCustomers) {
      const style = String(c.style || "Other");
      styleCounts.set(style, (styleCounts.get(style) || 0) + 1);
    }
    const styleBreakdown = Array.from(styleCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([label, count]) => ({
        label,
        count,
        pct: totalCustomers > 0 ? Math.round((count / totalCustomers) * 100) : 0,
      }));

    // 6-month registration series
    const monthBuckets = new Map<string, number>();
    const amountBuckets = new Map<string, number>();
    const now = new Date();
    const orderedMonths: { key: string; month: string }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      orderedMonths.push({ key, month: MONTH_LABELS[d.getMonth()] });
      monthBuckets.set(key, 0);
      amountBuckets.set(key, 0);
    }
    for (const c of allCustomers) {
      const key = String(c.firstVisit || "").slice(0, 7);
      if (monthBuckets.has(key)) {
        monthBuckets.set(key, (monthBuckets.get(key) || 0) + 1);
        amountBuckets.set(key, (amountBuckets.get(key) || 0) + (Number(c.amount) || 0));
      }
    }
    const maxReg = Math.max(1, ...Array.from(monthBuckets.values()));
    const registrationSeries = orderedMonths.map(({ key, month }) => {
      const val = monthBuckets.get(key) || 0;
      const amt = amountBuckets.get(key) || 0;
      return {
        month,
        value: val,
        amount: amt,
        max: maxReg,
        label: String(val),
      };
    });

    const recentCustomers = allCustomers.slice(0, 4).map((c) => ({
      id: String(c._id),
      code: String(c.code || ""),
      name: String(c.name || ""),
      firstVisit: String(c.firstVisit || ""),
      style: String(c.style || ""),
      consent: String(c.consent || "Opted-In"),
    }));

    const recentCampaigns = allCampaigns.slice(0, 4).map((c) => ({
      id: String(c._id),
      title: String(c.title || ""),
      createdAt: String(c.createdAt || ""),
      sent: Number(c.sent || 0),
      delivered: Number(c.delivered || 0),
      read: Number(c.read || 0),
      failed: Number(c.failed || 0),
    }));

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    const todayDocs = await customersCol
      .find({ firstVisit: todayStr }, { projection: { amount: 1 } })
      .toArray();
    const todayAmount = todayDocs.reduce(
      (sum, c) => sum + (Number(c.amount) || 0),
      0
    );

    return NextResponse.json({
      kpis: {
        totalCustomers,
        newThisMonth,
        optedInCount,
        totalCampaigns,
        avgDeliveryRate,
        todayAmount,
      },
      registrationSeries,
      styleBreakdown,
      recentCustomers,
      recentCampaigns,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load dashboard data",
      },
      { status: 500 }
    );
  }
}
