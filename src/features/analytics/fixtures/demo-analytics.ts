import type {
  AnalyticsFilters,
  OperatorAnalyticsData,
} from "@/features/analytics/types/analytics.types";
import {
  buildDeterministicReportFromFixtures,
  type DeterministicAggregationFixtureRecord,
} from "@/features/analytics/utils/chart-data.utils";
import {
  addDaysToDateString,
  getDhakaTodayDateString,
} from "@/features/schedule/utils/schedule-date.utils";

/**
 * Deterministic development-only preview data for Doctor Analytics & Earnings.
 * Strictly active ONLY when `isDevelopmentDemoModeEnabled()` returns true.
 * Every KPI, monthly bar, area point, status pie slice, rating distribution,
 * and CSV export row is derived deterministically from the exact same fixture pool
 * so zero contradictory totals can appear across charts.
 */

function shiftMonthDate(baseYmd: string, monthOffset: number, day: number): string {
  const [yStr, mStr] = baseYmd.split("-");
  const y = Number(yStr);
  const m = Number(mStr);
  const zeroIndexed = y * 12 + (m - 1) + monthOffset;
  const targetYear = Math.floor(zeroIndexed / 12);
  const targetMonth = ((zeroIndexed % 12) + 12) % 12 + 1;
  const clampedDay = Math.min(28, Math.max(1, day));
  return `${String(targetYear).padStart(4, "0")}-${String(targetMonth).padStart(2, "0")}-${String(clampedDay).padStart(2, "0")}`;
}

function buildDemoAnalyticsFixtures(): DeterministicAggregationFixtureRecord[] {
  const today = getDhakaTodayDateString();
  const names = [
    "Nusrat Jahan",
    "Tanvir Ahmed",
    "Farhana Yasmin",
    "Mahmudul Hasan",
    "Sadia Afrin",
    "Kamrul Islam",
    "Tasnim Tabassum",
    "Rafiqul Karim",
  ];

  const comments = [
    "Very clear explanation during telehealth consultation and thoughtful guidance.",
    "Punctual specialist visit with calm step-by-step advice.",
    "Helpful clinic consultation and clear follow-up notes.",
    "Professional consultation experience and prompt digital prescription.",
    "Detailed listening and reassuring specialist care.",
  ];

  const records: DeterministicAggregationFixtureRecord[] = [];
  let seq = 1;

  // Deterministic 8-month history covering current month through 7 months prior
  const monthlyConfigs: Array<{
    offset: number;
    paidCompleted: Array<{ amount: number; mode: "Online" | "In-Person"; rating: number | null }>;
    unpaidCancelled: number;
    paidConfirmed: number;
  }> = [
    {
      offset: -7,
      paidCompleted: [
        { amount: 1200, mode: "Online", rating: 5 },
        { amount: 1500, mode: "In-Person", rating: 4 },
        { amount: 1200, mode: "Online", rating: 5 },
      ],
      unpaidCancelled: 1,
      paidConfirmed: 0,
    },
    {
      offset: -6,
      paidCompleted: [
        { amount: 1500, mode: "In-Person", rating: 5 },
        { amount: 1200, mode: "Online", rating: 5 },
        { amount: 1500, mode: "In-Person", rating: 4 },
        { amount: 1300, mode: "Online", rating: 5 },
      ],
      unpaidCancelled: 1,
      paidConfirmed: 0,
    },
    {
      offset: -5,
      paidCompleted: [
        { amount: 1500, mode: "In-Person", rating: 5 },
        { amount: 1200, mode: "Online", rating: 4 },
        { amount: 1500, mode: "In-Person", rating: 5 },
        { amount: 1400, mode: "Online", rating: 5 },
        { amount: 1600, mode: "In-Person", rating: null },
      ],
      unpaidCancelled: 0,
      paidConfirmed: 0,
    },
    {
      offset: -4,
      paidCompleted: [
        { amount: 1500, mode: "In-Person", rating: 5 },
        { amount: 1200, mode: "Online", rating: 5 },
        { amount: 1500, mode: "In-Person", rating: 3 },
      ],
      unpaidCancelled: 1,
      paidConfirmed: 0,
    },
    {
      offset: -3,
      paidCompleted: [
        { amount: 1500, mode: "In-Person", rating: 5 },
        { amount: 1200, mode: "Online", rating: 5 },
        { amount: 1500, mode: "In-Person", rating: 4 },
        { amount: 1200, mode: "Online", rating: 5 },
        { amount: 1500, mode: "In-Person", rating: 5 },
      ],
      unpaidCancelled: 1,
      paidConfirmed: 0,
    },
    {
      offset: -2,
      paidCompleted: [
        { amount: 1500, mode: "In-Person", rating: 5 },
        { amount: 1200, mode: "Online", rating: 5 },
        { amount: 1600, mode: "In-Person", rating: 4 },
        { amount: 1300, mode: "Online", rating: 5 },
      ],
      unpaidCancelled: 0,
      paidConfirmed: 0,
    },
    {
      offset: -1,
      paidCompleted: [
        { amount: 1500, mode: "In-Person", rating: 5 },
        { amount: 1200, mode: "Online", rating: 5 },
        { amount: 1500, mode: "In-Person", rating: 5 },
        { amount: 1300, mode: "Online", rating: 4 },
        { amount: 1500, mode: "In-Person", rating: 5 },
      ],
      unpaidCancelled: 1,
      paidConfirmed: 0,
    },
  ];

  for (const cfg of monthlyConfigs) {
    cfg.paidCompleted.forEach((entry, idx) => {
      records.push({
        id: `demo-ana-${seq}`,
        dateYmd: shiftMonthDate(today, cfg.offset, 4 + idx * 4),
        appointmentStatus: "Completed",
        paymentStatus: "Paid",
        amount: entry.amount,
        consultationMode: entry.mode,
        rating: entry.rating,
        patientName: names[(seq + idx) % names.length],
        comment:
          entry.rating !== null ? comments[seq % comments.length] : null,
      });
      seq += 1;
    });

    for (let c = 0; c < cfg.unpaidCancelled; c += 1) {
      records.push({
        id: `demo-ana-${seq}`,
        dateYmd: shiftMonthDate(today, cfg.offset, 24 + c),
        appointmentStatus: "Cancelled",
        paymentStatus: "Unpaid",
        amount: 1200,
        consultationMode: "Online",
        rating: null,
      });
      seq += 1;
    }
  }

  // Current recent 7 days & today deterministic records (matches recent views)
  records.push(
    {
      id: `demo-ana-${seq++}`,
      dateYmd: addDaysToDateString(today, -3),
      appointmentStatus: "Completed",
      paymentStatus: "Paid",
      amount: 1500,
      consultationMode: "In-Person",
      rating: 5,
      patientName: "Nusrat Jahan",
      comment: "Very reassuring specialist review and smooth consultation experience.",
    },
    {
      id: `demo-ana-${seq++}`,
      dateYmd: addDaysToDateString(today, -1),
      appointmentStatus: "Completed",
      paymentStatus: "Paid",
      amount: 1200,
      consultationMode: "Online",
      rating: 5,
      patientName: "Tanvir Ahmed",
      comment: "Prompt telehealth connection and clear notes.",
    },
    {
      id: `demo-ana-${seq++}`,
      dateYmd: today,
      appointmentStatus: "Confirmed",
      paymentStatus: "Paid",
      amount: 1500,
      consultationMode: "In-Person",
      rating: null,
    },
    {
      id: `demo-ana-${seq++}`,
      dateYmd: today,
      appointmentStatus: "Pending",
      paymentStatus: "Unpaid",
      amount: 1200,
      consultationMode: "Online",
      rating: null,
    }
  );

  return records;
}

export function getDemoOperatorAnalytics(
  filters: AnalyticsFilters
): OperatorAnalyticsData {
  const allFixtures = buildDemoAnalyticsFixtures();
  const current = buildDeterministicReportFromFixtures({
    records: allFixtures,
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
  });

  // Compute genuine deterministic previous comparison only when dateFrom & dateTo are bounded
  let comparison: OperatorAnalyticsData["comparison"] = null;
  if (filters.dateFrom && filters.dateTo) {
    const startMs = new Date(`${filters.dateFrom}T00:00:00Z`).getTime();
    const endMs = new Date(`${filters.dateTo}T00:00:00Z`).getTime();
    const spanDays = Math.max(
      1,
      Math.round((endMs - startMs) / (24 * 60 * 60 * 1000)) + 1
    );
    const prevEnd = addDaysToDateString(filters.dateFrom, -1);
    const prevStart = addDaysToDateString(prevEnd, -(spanDays - 1));
    const previousReport = buildDeterministicReportFromFixtures({
      records: allFixtures,
      dateFrom: prevStart,
      dateTo: prevEnd,
    });

    comparison = {
      previousLabel: "preceding period",
      revenue: {
        current: current.summary.totalRevenue,
        previous: previousReport.summary.totalRevenue,
      },
      appointments: {
        current: current.summary.totalAppointments,
        previous: previousReport.summary.totalAppointments,
      },
      completed: {
        current: current.summary.completedAppointments,
        previous: previousReport.summary.completedAppointments,
      },
      averageRating: {
        current: current.summary.averageRating,
        previous: previousReport.summary.averageRating,
      },
    };
  }

  return {
    ...current,
    comparison,
    period: {
      ...current.period,
      groupBy: filters.groupBy ?? "month",
    },
    isDemoPreview: true,
  };
}
