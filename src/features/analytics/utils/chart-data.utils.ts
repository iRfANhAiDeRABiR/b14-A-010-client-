import { APPOINTMENT_STATUS_CHART_COLORS } from "@/constants/analytics";
import type {
  AppointmentStatusDistributionItem,
  ConsultationModeDistributionItem,
  MonthlyAppointmentVolumePoint,
  MonthlyEarningsBreakdownRow,
  MonthlyRevenuePoint,
  OperatorAnalyticsData,
  OperatorFeedbackItem,
  RatingDistributionItem,
} from "@/features/analytics/types/analytics.types";
import type {
  AppointmentStatus,
  ConsultationMode,
  PaymentStatus,
} from "@/types";

const SHORT_MONTHS = [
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
] as const;

const FULL_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function formatYearMonthShort(
  year: number,
  month: number,
  day?: number
): string {
  const mIdx = Math.max(0, Math.min(11, month - 1));
  const mName = SHORT_MONTHS[mIdx] ?? String(month);
  if (typeof day === "number" && Number.isFinite(day) && day > 0) {
    return `${day} ${mName}`;
  }
  const shortYear = String(year).slice(-2);
  return `${mName} '${shortYear}`;
}

export function formatYearMonthLong(
  year: number,
  month: number,
  day?: number
): string {
  const mIdx = Math.max(0, Math.min(11, month - 1));
  const mName = FULL_MONTHS[mIdx] ?? String(month);
  if (typeof day === "number" && Number.isFinite(day) && day > 0) {
    return `${day} ${mName} ${year}`;
  }
  return `${mName} ${year}`;
}

function comparePeriodChronologically(
  a: { year: number; month: number; day?: number },
  b: { year: number; month: number; day?: number }
): number {
  if (a.year !== b.year) {
    return a.year - b.year;
  }
  if (a.month !== b.month) {
    return a.month - b.month;
  }
  return (a.day ?? 0) - (b.day ?? 0);
}

export interface NormalizedRevenueChartPoint {
  periodKey: string;
  axisLabel: string;
  fullLabel: string;
  revenue: number;
  paidTransactions: number;
  year: number;
  month: number;
  day?: number;
}

export function normalizeRevenueChartSeries(
  points: readonly MonthlyRevenuePoint[] | undefined
): NormalizedRevenueChartPoint[] {
  if (!points || points.length === 0) {
    return [];
  }

  return [...points]
    .sort(comparePeriodChronologically)
    .map((pt) => {
      const safeRevenue = Number.isFinite(pt.revenue) ? pt.revenue : 0;
      const safePaid = Number.isFinite(pt.paidTransactions)
        ? pt.paidTransactions
        : 0;
      return {
        periodKey: `${pt.year}-${String(pt.month).padStart(2, "0")}${pt.day ? `-${String(pt.day).padStart(2, "0")}` : ""}`,
        axisLabel: pt.label || formatYearMonthShort(pt.year, pt.month, pt.day),
        fullLabel: pt.label || formatYearMonthLong(pt.year, pt.month, pt.day),
        revenue: safeRevenue,
        paidTransactions: safePaid,
        year: pt.year,
        month: pt.month,
        day: pt.day,
      };
    });
}

export interface NormalizedAppointmentChartPoint {
  periodKey: string;
  axisLabel: string;
  fullLabel: string;
  totalAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  year: number;
  month: number;
  day?: number;
}

export function normalizeAppointmentVolumeSeries(
  points: readonly MonthlyAppointmentVolumePoint[] | undefined
): NormalizedAppointmentChartPoint[] {
  if (!points || points.length === 0) {
    return [];
  }

  return [...points]
    .sort(comparePeriodChronologically)
    .map((pt) => ({
      periodKey: `${pt.year}-${String(pt.month).padStart(2, "0")}${pt.day ? `-${String(pt.day).padStart(2, "0")}` : ""}`,
      axisLabel: pt.label || formatYearMonthShort(pt.year, pt.month, pt.day),
      fullLabel: pt.label || formatYearMonthLong(pt.year, pt.month, pt.day),
      totalAppointments: Number.isFinite(pt.totalAppointments)
        ? pt.totalAppointments
        : 0,
      completedAppointments: Number.isFinite(pt.completedAppointments)
        ? pt.completedAppointments
        : 0,
      cancelledAppointments: Number.isFinite(pt.cancelledAppointments)
        ? pt.cancelledAppointments
        : 0,
      year: pt.year,
      month: pt.month,
      day: pt.day,
    }));
}

export interface NormalizedStatusSlice {
  status: AppointmentStatus;
  count: number;
  percentage: number;
  percentageLabel: string;
  color: string;
}

const ORDERED_STATUSES: readonly AppointmentStatus[] = [
  "Completed",
  "Confirmed",
  "Pending",
  "Cancelled",
];

export function normalizeStatusDistribution(
  items: readonly AppointmentStatusDistributionItem[] | undefined
): { slices: NormalizedStatusSlice[]; total: number } {
  if (!items || items.length === 0) {
    return { slices: [], total: 0 };
  }

  const countMap = new Map<AppointmentStatus, number>();
  for (const item of items) {
    if (Number.isFinite(item.count) && item.count >= 0) {
      countMap.set(item.status, (countMap.get(item.status) ?? 0) + item.count);
    }
  }

  const total = Array.from(countMap.values()).reduce((acc, n) => acc + n, 0);
  if (total === 0) {
    return { slices: [], total: 0 };
  }

  const slices: NormalizedStatusSlice[] = ORDERED_STATUSES.map((status) => {
    const count = countMap.get(status) ?? 0;
    const pct = total > 0 ? (count / total) * 100 : 0;
    return {
      status,
      count,
      percentage: pct,
      percentageLabel: `${pct.toFixed(1)}%`,
      color: APPOINTMENT_STATUS_CHART_COLORS[status],
    };
  }).filter((slice) => slice.count > 0 || countMap.has(slice.status));

  return { slices, total };
}

export interface NormalizedModeSlice {
  mode: ConsultationMode;
  count: number;
  percentage: number;
  percentageLabel: string;
}

export function normalizeModeDistribution(
  items: readonly ConsultationModeDistributionItem[] | undefined
): { slices: NormalizedModeSlice[]; total: number } {
  if (!items || items.length === 0) {
    return { slices: [], total: 0 };
  }

  const counts = {
    Online: 0,
    "In-Person": 0,
  };

  for (const item of items) {
    if (Number.isFinite(item.count) && item.count >= 0) {
      counts[item.mode] = (counts[item.mode] ?? 0) + item.count;
    }
  }

  const total = counts.Online + counts["In-Person"];
  if (total === 0) {
    return { slices: [], total: 0 };
  }

  const onlinePct = (counts.Online / total) * 100;
  const inPersonPct = (counts["In-Person"] / total) * 100;

  return {
    total,
    slices: [
      {
        mode: "Online",
        count: counts.Online,
        percentage: onlinePct,
        percentageLabel: `${onlinePct.toFixed(1)}%`,
      },
      {
        mode: "In-Person",
        count: counts["In-Person"],
        percentage: inPersonPct,
        percentageLabel: `${inPersonPct.toFixed(1)}%`,
      },
    ],
  };
}

export interface NormalizedRatingBucket {
  rating: 5 | 4 | 3 | 2 | 1;
  count: number;
  percentage: number;
}

export function normalizeRatingDistribution(
  buckets: readonly RatingDistributionItem[] | undefined,
  declaredTotalReviews?: number
): { buckets: NormalizedRatingBucket[]; totalReviews: number } {
  if (!buckets || buckets.length === 0) {
    return { buckets: [], totalReviews: declaredTotalReviews ?? 0 };
  }

  const countMap = new Map<number, number>();
  for (const b of buckets) {
    if (Number.isFinite(b.count) && b.count >= 0) {
      countMap.set(b.rating, b.count);
    }
  }

  const bucketSum = Array.from(countMap.values()).reduce((a, b) => a + b, 0);
  const totalReviews =
    typeof declaredTotalReviews === "number" && declaredTotalReviews > 0
      ? declaredTotalReviews
      : bucketSum;

  if (totalReviews === 0) {
    return { buckets: [], totalReviews: 0 };
  }

  const ratings: Array<5 | 4 | 3 | 2 | 1> = [5, 4, 3, 2, 1];
  return {
    totalReviews,
    buckets: ratings.map((star) => {
      const count = countMap.get(star) ?? 0;
      const percentage = (count / totalReviews) * 100;
      return {
        rating: star,
        count,
        percentage,
      };
    }),
  };
}

export function sortMonthlyBreakdown(
  rows: readonly MonthlyEarningsBreakdownRow[] | undefined,
  direction: "asc" | "desc" = "desc"
): MonthlyEarningsBreakdownRow[] {
  if (!rows || rows.length === 0) {
    return [];
  }

  return [...rows].sort((a, b) => {
    const cmp = comparePeriodChronologically(a, b);
    return direction === "asc" ? cmp : -cmp;
  });
}

export interface DeterministicAggregationFixtureRecord {
  id: string;
  dateYmd: string;
  appointmentStatus: AppointmentStatus;
  paymentStatus: PaymentStatus;
  amount: number;
  consultationMode: ConsultationMode;
  rating: number | null;
  patientName?: string;
  comment?: string | null;
}

/**
 * Deterministic reference-model builder strictly for isolated unit verification
 * (Mandatory Numerical Accuracy Test Dataset in Section 47) and isolated development preview fixtures.
 * Never used as a replacement for MongoDB backend aggregation in production.
 */
export function buildDeterministicReportFromFixtures(params: {
  records: readonly DeterministicAggregationFixtureRecord[];
  dateFrom?: string;
  dateTo?: string;
}): OperatorAnalyticsData {
  const { records, dateFrom, dateTo } = params;

  const filtered = records.filter((rec) => {
    if (dateFrom && rec.dateYmd < dateFrom) {
      return false;
    }
    if (dateTo && rec.dateYmd > dateTo) {
      return false;
    }
    return true;
  });

  let totalRevenue = 0;
  let paidTransactions = 0;
  let completedAppointments = 0;
  let confirmedAppointments = 0;
  let pendingAppointments = 0;
  let cancelledAppointments = 0;
  let ratingSum = 0;
  let totalReviews = 0;

  const statusCounts: Record<AppointmentStatus, number> = {
    Completed: 0,
    Confirmed: 0,
    Pending: 0,
    Cancelled: 0,
  };
  const modeCounts: Record<ConsultationMode, number> = {
    Online: 0,
    "In-Person": 0,
  };
  const ratingCounts: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  interface MonthBucket {
    year: number;
    month: number;
    totalAppointments: number;
    completedAppointments: number;
    cancelledAppointments: number;
    paidTransactions: number;
    revenue: number;
    ratingSum: number;
    reviewCount: number;
  }

  const monthBuckets = new Map<string, MonthBucket>();
  const recentFeedback: OperatorFeedbackItem[] = [];

  for (const rec of filtered) {
    const [yStr, mStr] = rec.dateYmd.split("-");
    const year = Number(yStr);
    const month = Number(mStr);
    const key = `${year}-${String(month).padStart(2, "0")}`;

    let bucket = monthBuckets.get(key);
    if (!bucket) {
      bucket = {
        year,
        month,
        totalAppointments: 0,
        completedAppointments: 0,
        cancelledAppointments: 0,
        paidTransactions: 0,
        revenue: 0,
        ratingSum: 0,
        reviewCount: 0,
      };
      monthBuckets.set(key, bucket);
    }

    bucket.totalAppointments += 1;
    statusCounts[rec.appointmentStatus] += 1;
    modeCounts[rec.consultationMode] += 1;

    if (rec.appointmentStatus === "Completed") {
      completedAppointments += 1;
      bucket.completedAppointments += 1;
    } else if (rec.appointmentStatus === "Confirmed") {
      confirmedAppointments += 1;
    } else if (rec.appointmentStatus === "Pending") {
      pendingAppointments += 1;
    } else if (rec.appointmentStatus === "Cancelled") {
      cancelledAppointments += 1;
      bucket.cancelledAppointments += 1;
    }

    // ONLY verified Paid transactions contribute to revenue
    if (rec.paymentStatus === "Paid" && Number.isFinite(rec.amount) && rec.amount >= 0) {
      totalRevenue += rec.amount;
      paidTransactions += 1;
      bucket.revenue += rec.amount;
      bucket.paidTransactions += 1;
    }

    if (
      typeof rec.rating === "number" &&
      rec.rating >= 1 &&
      rec.rating <= 5
    ) {
      const roundedStar = Math.round(rec.rating) as 1 | 2 | 3 | 4 | 5;
      ratingCounts[roundedStar] += 1;
      ratingSum += rec.rating;
      totalReviews += 1;
      bucket.ratingSum += rec.rating;
      bucket.reviewCount += 1;

      if (rec.patientName) {
        recentFeedback.push({
          id: `fb-${rec.id}`,
          patientName: rec.patientName,
          rating: rec.rating,
          comment: rec.comment ?? null,
          reviewedAt: `${rec.dateYmd}T12:00:00Z`,
          consultationMode: rec.consultationMode,
        });
      }
    }
  }

  const orderedMonths = Array.from(monthBuckets.values()).sort(
    comparePeriodChronologically
  );

  return {
    summary: {
      totalRevenue,
      totalAppointments: filtered.length,
      completedAppointments,
      confirmedAppointments,
      pendingAppointments,
      cancelledAppointments,
      upcomingAppointments: confirmedAppointments,
      averageRating:
        totalReviews > 0 ? Number((ratingSum / totalReviews).toFixed(2)) : null,
      totalReviews,
      paidTransactions,
      currency: "BDT",
    },
    monthlyRevenue: orderedMonths.map((b) => ({
      year: b.year,
      month: b.month,
      revenue: b.revenue,
      paidTransactions: b.paidTransactions,
    })),
    monthlyAppointments: orderedMonths.map((b) => ({
      year: b.year,
      month: b.month,
      totalAppointments: b.totalAppointments,
      completedAppointments: b.completedAppointments,
      cancelledAppointments: b.cancelledAppointments,
    })),
    appointmentStatusDistribution: [
      { status: "Completed", count: statusCounts.Completed },
      { status: "Confirmed", count: statusCounts.Confirmed },
      { status: "Pending", count: statusCounts.Pending },
      { status: "Cancelled", count: statusCounts.Cancelled },
    ],
    consultationModeDistribution: [
      {
        mode: "Online",
        count: modeCounts.Online,
        includedStatusesLabel: "All statuses in reporting window",
      },
      {
        mode: "In-Person",
        count: modeCounts["In-Person"],
        includedStatusesLabel: "All statuses in reporting window",
      },
    ],
    ratingDistribution: [
      { rating: 5, count: ratingCounts[5] },
      { rating: 4, count: ratingCounts[4] },
      { rating: 3, count: ratingCounts[3] },
      { rating: 2, count: ratingCounts[2] },
      { rating: 1, count: ratingCounts[1] },
    ],
    recentFeedback: recentFeedback
      .sort((a, b) => b.reviewedAt.localeCompare(a.reviewedAt))
      .slice(0, 5),
    monthlyBreakdown: orderedMonths.map((b) => ({
      year: b.year,
      month: b.month,
      totalAppointments: b.totalAppointments,
      completedAppointments: b.completedAppointments,
      cancelledAppointments: b.cancelledAppointments,
      paidTransactions: b.paidTransactions,
      revenue: b.revenue,
      averageRating:
        b.reviewCount > 0
          ? Number((b.ratingSum / b.reviewCount).toFixed(2))
          : null,
      reviewCount: b.reviewCount,
    })),
    period: {
      dateFrom: dateFrom ?? null,
      dateTo: dateTo ?? null,
      groupBy: "month",
      timezone: "Asia/Dhaka",
      isCompleteRange: true,
    },
  };
}
