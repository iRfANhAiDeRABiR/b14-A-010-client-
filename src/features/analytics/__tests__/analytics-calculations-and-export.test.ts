import { describe, expect, it } from "vitest";

import { analyticsCustomRangeSchema } from "@/features/analytics/schemas/analytics-filter.schema";
import {
  buildAnalyticsReportFilename,
  sanitizeCsvCell,
  serializeAnalyticsReportCsv,
} from "@/features/analytics/utils/analytics-export.utils";
import {
  calculateAveragePaymentAmount,
  calculateCompletionRate,
  formatCompactBdt,
  formatNumericPeriodComparison,
  formatRatingPointComparison,
} from "@/features/analytics/utils/analytics-format.utils";
import { resolveAnalyticsReportingPeriod } from "@/features/analytics/utils/analytics-period.utils";
import {
  buildDeterministicReportFromFixtures,
  normalizeAppointmentVolumeSeries,
  normalizeModeDistribution,
  normalizeRatingDistribution,
  normalizeRevenueChartSeries,
  normalizeStatusDistribution,
  type DeterministicAggregationFixtureRecord,
} from "@/features/analytics/utils/chart-data.utils";

describe("Mandatory Technical Challenge 01 — Deterministic Numerical Accuracy Dataset", () => {
  it("computes exact revenue, status counts, completion & rating averages excluding unpaid & cancelled holds", () => {
    const dataset: DeterministicAggregationFixtureRecord[] = [
      {
        id: "apt-01",
        dateYmd: "2026-12-05",
        paymentStatus: "Paid",
        amount: 1000,
        appointmentStatus: "Completed",
        consultationMode: "Online",
        rating: 5,
        patientName: "Synthetic Patient 1",
        comment: "Very helpful consultation",
      },
      {
        id: "apt-02",
        dateYmd: "2026-12-10",
        paymentStatus: "Paid",
        amount: 1500,
        appointmentStatus: "Completed",
        consultationMode: "In-Person",
        rating: 4,
        patientName: "Synthetic Patient 2",
        comment: "Clear explanation",
      },
      {
        id: "apt-03",
        dateYmd: "2026-12-14",
        paymentStatus: "Unpaid",
        amount: 800,
        appointmentStatus: "Pending",
        consultationMode: "Online",
        rating: null,
      },
      {
        id: "apt-04",
        dateYmd: "2026-12-18",
        paymentStatus: "Unpaid",
        amount: 1200,
        appointmentStatus: "Cancelled",
        consultationMode: "In-Person",
        rating: null,
      },
      {
        id: "apt-05",
        dateYmd: "2026-12-22",
        paymentStatus: "Paid",
        amount: 2000,
        appointmentStatus: "Confirmed",
        consultationMode: "In-Person",
        rating: null,
      },
    ];

    const report = buildDeterministicReportFromFixtures({
      records: dataset,
      dateFrom: "2026-12-01",
      dateTo: "2026-12-31",
    });

    // Exact expected verification checks from Section 47
    expect(report.summary.totalAppointments).toBe(5);
    expect(report.summary.completedAppointments).toBe(2);
    expect(report.summary.pendingAppointments).toBe(1);
    expect(report.summary.confirmedAppointments).toBe(1);
    expect(report.summary.cancelledAppointments).toBe(1);
    expect(report.summary.paidTransactions).toBe(3);
    expect(report.summary.totalRevenue).toBe(4500); // 1000 + 1500 + 2000 (excludes 800 & 1200 unpaid)
    expect(report.summary.averageRating).toBe(4.5); // (5 + 4) / 2
    expect(report.summary.totalReviews).toBe(2);
    expect(
      calculateAveragePaymentAmount(
        report.summary.totalRevenue,
        report.summary.paidTransactions
      )
    ).toBe(1500);
    expect(
      calculateCompletionRate(
        report.summary.completedAppointments,
        report.summary.totalAppointments
      )
    ).toBe(40);

    // Chart data & summary agreement check
    const statusNorm = normalizeStatusDistribution(
      report.appointmentStatusDistribution
    );
    expect(statusNorm.total).toBe(5);
    expect(report.monthlyBreakdown?.[0]?.revenue).toBe(4500);
    expect(report.monthlyRevenue[0]?.revenue).toBe(4500);
    expect(report.monthlyAppointments[0]?.totalAppointments).toBe(5);
  });
});

describe("Analytics Reporting Periods, Validation & Edge Cases", () => {
  it("handles month boundaries, leap-year February, and year rollovers accurately in Asia/Dhaka", () => {
    const leapMarch = new Date("2024-03-10T10:00:00+06:00");
    const leapPrevMonth = resolveAnalyticsReportingPeriod({
      preset: "previousMonth",
      referenceDate: leapMarch,
    });
    expect(leapPrevMonth.dateFrom).toBe("2024-02-01");
    expect(leapPrevMonth.dateTo).toBe("2024-02-29");

    const janMorning = new Date("2027-01-05T09:00:00+06:00");
    const sixMonthsAcrossYear = resolveAnalyticsReportingPeriod({
      preset: "last6months",
      referenceDate: janMorning,
    });
    expect(sixMonthsAcrossYear.dateFrom).toBe("2026-08-01");
    expect(sixMonthsAcrossYear.dateTo).toBe("2027-01-05");
    expect(sixMonthsAcrossYear.groupBy).toBe("month");

    const todayPeriod = resolveAnalyticsReportingPeriod({
      preset: "today",
      referenceDate: janMorning,
    });
    expect(todayPeriod.dateFrom).toBe("2027-01-05");
    expect(todayPeriod.dateTo).toBe("2027-01-05");
    expect(todayPeriod.groupBy).toBe("day");

    const allTime = resolveAnalyticsReportingPeriod({ preset: "allTime" });
    expect(allTime.dateFrom).toBeUndefined();
    expect(allTime.dateTo).toBeUndefined();
  });

  it("rejects inverted custom date ranges via Zod schema", () => {
    expect(
      analyticsCustomRangeSchema.safeParse({
        dateFrom: "2026-06-30",
        dateTo: "2026-01-01",
      }).success
    ).toBe(false);

    expect(
      analyticsCustomRangeSchema.safeParse({
        dateFrom: "2026-01-01",
        dateTo: "2026-06-30",
      }).success
    ).toBe(true);
  });
});

describe("Chronological Chart Sorting, Comparisons & Ratings Math", () => {
  it("sorts months strictly by year/month chronologically rather than alphabetically", () => {
    const rev = normalizeRevenueChartSeries([
      { year: 2026, month: 2, revenue: 2000, paidTransactions: 2 },
      { year: 2025, month: 12, revenue: 1000, paidTransactions: 1 },
      { year: 2026, month: 1, revenue: 1500, paidTransactions: 1 },
    ]);
    expect(rev.map((p) => p.axisLabel)).toEqual([
      "Dec '25",
      "Jan '26",
      "Feb '26",
    ]);

    const apts = normalizeAppointmentVolumeSeries([
      {
        year: 2026,
        month: 2,
        totalAppointments: 4,
        completedAppointments: 3,
        cancelledAppointments: 1,
      },
      {
        year: 2025,
        month: 12,
        totalAppointments: 2,
        completedAppointments: 2,
        cancelledAppointments: 0,
      },
    ]);
    expect(apts.map((p) => p.year)).toEqual([2025, 2026]);
  });

  it("handles zero-previous baselines, null ratings, cancellation polarity, and rating buckets safely", () => {
    expect(
      formatNumericPeriodComparison({ current: 1500, previous: 0 })
    ).toMatchObject({
      direction: "new",
      isPositiveOutcome: true,
    });

    expect(
      formatNumericPeriodComparison({
        current: 5,
        previous: 2,
        higherIsPositive: false,
      }).isPositiveOutcome
    ).toBe(false);

    expect(
      formatNumericPeriodComparison({ current: 1000, previous: null }).direction
    ).toBe("unavailable");

    expect(
      formatRatingPointComparison({ current: 4.8, previous: 4.6 }).text
    ).toBe("+0.2 rating pts vs previous period");

    expect(formatCompactBdt(125000)).toBe("৳125k");

    const modeDist = normalizeModeDistribution([
      { mode: "Online", count: 45 },
      { mode: "In-Person", count: 30 },
    ]);
    expect(modeDist.slices[0]?.percentageLabel).toBe("60.0%");
    expect(modeDist.slices[1]?.percentageLabel).toBe("40.0%");

    const ratings = normalizeRatingDistribution(
      [
        { rating: 5, count: 70 },
        { rating: 4, count: 12 },
        { rating: 3, count: 3 },
        { rating: 2, count: 1 },
        { rating: 1, count: 0 },
      ],
      86
    );
    expect(ratings.buckets[0]?.percentage).toBeCloseTo((70 / 86) * 100, 3);
  });
});

describe("Secure Aggregate CSV Report Export", () => {
  it("neutralizes spreadsheet formulas, excludes patient PII, and preserves totals", () => {
    expect(sanitizeCsvCell("=CMD()")).toBe("'=CMD()");
    expect(sanitizeCsvCell("+SUM(A1:A2)")).toBe("'+SUM(A1:A2)");
    expect(sanitizeCsvCell('Safe "Quoted", Value')).toBe('"Safe ""Quoted"", Value"');

    const report = buildDeterministicReportFromFixtures({
      records: [
        {
          id: "csv-1",
          dateYmd: "2026-11-12",
          appointmentStatus: "Completed",
          paymentStatus: "Paid",
          amount: 1500,
          consultationMode: "Online",
          rating: 5,
          patientName: "Confidential Patient Name",
          comment: "Confidential symptom remark",
        },
      ],
      dateFrom: "2026-11-01",
      dateTo: "2026-11-30",
    });

    const csv = serializeAnalyticsReportCsv(report, {
      periodLabel: "=InjectedLabel",
    });

    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("'=InjectedLabel");
    expect(csv).toContain("November 2026,1,1,0,1,1500,5.00,1");
    expect(csv).toContain("Period Summary Total,1,1,0,1,1500,5.00,1");
    // Privacy check: patient PII MUST NEVER enter CSV exports
    expect(csv).not.toContain("Confidential Patient Name");
    expect(csv).not.toContain("Confidential symptom remark");

    expect(
      buildAnalyticsReportFilename("2026-11-01", "2026-11-30")
    ).toBe("CareSync-Earnings-2026-11-01-2026-11-30.csv");
  });
});
