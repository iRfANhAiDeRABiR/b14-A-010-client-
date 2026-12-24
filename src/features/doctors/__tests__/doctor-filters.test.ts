import { describe, expect, it } from "vitest";

import {
  formatDoctorAvailability,
  formatDoctorExperience,
  formatDoctorFee,
} from "@/components/doctors/doctor-display.utils";
import { ROUTE_HELPERS } from "@/constants/routes";
import { buildPaginationTokens } from "@/features/doctors/components/doctor-pagination";
import { DEMO_CATALOG_DOCTORS } from "@/features/doctors/fixtures/demo-doctors";
import {
  getDemoDoctorLocations,
  getDemoDoctorSuggestions,
  queryDemoDoctorsCatalog,
} from "@/features/doctors/fixtures/demo-doctors-catalog";
import {
  createDefaultDoctorFilters,
  validateFeeRangeInputs,
} from "@/features/doctors/schemas/doctor-filter.schema";
import {
  buildActiveFilterChips,
  countActiveDoctorFilters,
  formatResultRangeSummary,
  parseDoctorFiltersFromSearchParams,
  serializeDoctorFiltersToQueryString,
} from "@/features/doctors/utils/doctor-query.utils";

describe("Doctor filter validation, URL parsing, and serialization", () => {
  it("parses valid compound URL parameters accurately", () => {
    const params = new URLSearchParams(
      "search=  Rahman  &condition=Hypertension&department=Cardiology&location=Dhaka&minFee=500&maxFee=2000&mode=Online&minRating=4.5&sort=fee_asc&page=2&limit=24"
    );

    const { filters, feeRangeWarning } =
      parseDoctorFiltersFromSearchParams(params);

    expect(feeRangeWarning).toBeUndefined();
    expect(filters).toEqual({
      search: "Rahman",
      condition: "Hypertension",
      department: "Cardiology",
      location: "Dhaka",
      minFee: 500,
      maxFee: 2000,
      mode: "Online",
      minRating: 4.5,
      sort: "fee_asc",
      page: 2,
      limit: 24,
    });
  });

  it("permits zero minimum fee and single-sided fee boundaries", () => {
    const zeroMin = parseDoctorFiltersFromSearchParams(
      new URLSearchParams("minFee=0")
    );
    expect(zeroMin.feeRangeWarning).toBeUndefined();
    expect(zeroMin.filters.minFee).toBe(0);
    expect(zeroMin.filters.maxFee).toBeUndefined();

    const maxOnly = parseDoctorFiltersFromSearchParams(
      new URLSearchParams("maxFee=1500")
    );
    expect(maxOnly.feeRangeWarning).toBeUndefined();
    expect(maxOnly.filters.minFee).toBeUndefined();
    expect(maxOnly.filters.maxFee).toBe(1500);
  });

  it("recovers safely from invalid URL parameters without crashing or forwarding invalid values", () => {
    const params = new URLSearchParams(
      "department=Neurology&page=-1&limit=100000&minFee=-500&minRating=15&sort=invalid"
    );

    const { filters, feeRangeWarning } =
      parseDoctorFiltersFromSearchParams(params);

    expect(filters.department).toBe("Neurology");
    expect(filters.page).toBe(1);
    expect(filters.limit).toBe(12);
    expect(filters.minFee).toBeUndefined();
    expect(filters.maxFee).toBeUndefined();
    expect(filters.minRating).toBeUndefined();
    expect(filters.sort).toBe("rating");
    expect(feeRangeWarning).toMatch(/negative/i);
  });

  it("recovers from non-numeric page and inverted minFee > maxFee URL parameters", () => {
    const params = new URLSearchParams(
      "department=Neurology&page=abc&minFee=2000&maxFee=500"
    );

    const { filters, feeRangeWarning } =
      parseDoctorFiltersFromSearchParams(params);

    expect(filters.department).toBe("Neurology");
    expect(filters.page).toBe(1);
    expect(filters.minFee).toBeUndefined();
    expect(filters.maxFee).toBeUndefined();
    expect(feeRangeWarning).toMatch(/cannot exceed/i);
  });

  it("serializes filters cleanly, omits defaults, encodes special characters, and preserves unrelated params", () => {
    const existing = new URLSearchParams("utm_source=newsletter&department=Old");
    const serialized = serializeDoctorFiltersToQueryString(
      {
        search: "Dr. O'Brien & Co",
        department: "General Medicine",
        location: "Dhaka",
        minFee: 500,
        maxFee: 2000,
        mode: "Online",
        sort: "rating",
        page: 1,
        limit: 12,
      },
      existing
    );

    const reparsed = new URLSearchParams(serialized);
    expect(reparsed.get("utm_source")).toBe("newsletter");
    expect(reparsed.get("search")).toBe("Dr. O'Brien & Co");
    expect(reparsed.get("department")).toBe("General Medicine");
    expect(reparsed.get("location")).toBe("Dhaka");
    expect(reparsed.get("minFee")).toBe("500");
    expect(reparsed.get("maxFee")).toBe("2000");
    expect(reparsed.get("mode")).toBe("Online");
    expect(reparsed.has("sort")).toBe(false);
    expect(reparsed.has("page")).toBe(false);
    expect(reparsed.has("limit")).toBe(false);
  });

  it("aligns seamlessly with homepage search and footer department URL builders", () => {
    // Flow 01 - 03: Homepage search routes
    const combinedUrl = ROUTE_HELPERS.doctorsSearch({
      search: "Dermatology",
      location: "Dhaka",
    });
    const combinedParams = new URLSearchParams(combinedUrl.split("?")[1] ?? "");
    const combinedParsed = parseDoctorFiltersFromSearchParams(combinedParams);
    expect(combinedParsed.filters.search).toBe("Dermatology");
    expect(combinedParsed.filters.location).toBe("Dhaka");

    // Flow 04 - 05: Department & footer links
    const deptUrl = ROUTE_HELPERS.doctorsByDepartment("General Medicine");
    expect(deptUrl).toBe("/doctors?department=General%20Medicine");
    const deptParams = new URLSearchParams(deptUrl.split("?")[1] ?? "");
    const deptParsed = parseDoctorFiltersFromSearchParams(deptParams);
    expect(deptParsed.filters.department).toBe("General Medicine");
  });

  it("builds accurate active filter chips including combined and partial fee labels", () => {
    const chips = buildActiveFilterChips({
      ...createDefaultDoctorFilters(),
      department: "Cardiology",
      location: "Dhaka",
      minFee: 500,
      maxFee: 1500,
      mode: "Online",
      minRating: 4.5,
    });

    expect(chips.map((c) => c.key)).toEqual([
      "department",
      "location",
      "fee",
      "mode",
      "minRating",
    ]);
    expect(chips.find((c) => c.key === "fee")?.label).toMatch(/500.*1,500/);
    expect(countActiveDoctorFilters({
      ...createDefaultDoctorFilters(),
      department: "Cardiology",
      minFee: 500,
    })).toBe(2);

    const partialMinChips = buildActiveFilterChips({
      ...createDefaultDoctorFilters(),
      minFee: 500,
    });
    expect(partialMinChips[0]?.label).toMatch(/^From .*500/);

    const partialMaxChips = buildActiveFilterChips({
      ...createDefaultDoctorFilters(),
      maxFee: 1500,
    });
    expect(partialMaxChips[0]?.label).toMatch(/^Up to .*1,500/);
  });

  it("validates fee range inputs and rejects negative or inverted ranges", () => {
    expect(validateFeeRangeInputs("0", "2000")).toEqual({
      valid: true,
      minFee: 0,
      maxFee: 2000,
    });
    expect(validateFeeRangeInputs("-100", "2000").valid).toBe(false);
    expect(validateFeeRangeInputs("5000", "1000").valid).toBe(false);
    expect(validateFeeRangeInputs("abc", "1000").valid).toBe(false);
  });
});

describe("Mandatory Challenge 04 Compound Query Scenarios (isolated development fixtures)", () => {
  it("contains 36 demo specialists covering all 6 mandatory departments and 8 cities", () => {
    expect(DEMO_CATALOG_DOCTORS.length).toBe(36);
    const locations = getDemoDoctorLocations();
    expect(locations.length).toBeGreaterThanOrEqual(8);
    expect(locations).toContain("Dhaka");
    expect(locations).toContain("Chattogram");
  });

  it("Scenario 01: Cardiology + Dhaka + ৳500–৳2,000 + Highest Rated", () => {
    const res = queryDemoDoctorsCatalog({
      ...createDefaultDoctorFilters(),
      department: "Cardiology",
      location: "Dhaka",
      minFee: 500,
      maxFee: 2000,
      sort: "rating",
    });

    expect(res.meta.total).toBeGreaterThanOrEqual(2);
    expect(res.data.length).toBe(res.meta.total);

    for (const doctor of res.data) {
      expect(doctor.department.name).toBe("Cardiology");
      expect(doctor.clinic.city).toBe("Dhaka");
      expect(doctor.consultationFee).toBeGreaterThanOrEqual(500);
      expect(doctor.consultationFee).toBeLessThanOrEqual(2000);
    }

    // Verify descending rating order
    for (let i = 1; i < res.data.length; i += 1) {
      const prev = res.data[i - 1].averageRating ?? -1;
      const curr = res.data[i].averageRating ?? -1;
      expect(prev).toBeGreaterThanOrEqual(curr);
    }
  });

  it("Scenario 02: Dermatology + Online + Max Fee ৳1,500", () => {
    const res = queryDemoDoctorsCatalog({
      ...createDefaultDoctorFilters(),
      department: "Dermatology",
      mode: "Online",
      maxFee: 1500,
    });

    expect(res.meta.total).toBeGreaterThanOrEqual(3);
    for (const doctor of res.data) {
      expect(doctor.department.name).toBe("Dermatology");
      expect(doctor.consultationModes).toContain("Online");
      expect(doctor.consultationFee).toBeLessThanOrEqual(1500);
    }
  });

  it("Scenario 03: Chattogram sorted by Lowest Consultation Fee (fee_asc)", () => {
    const res = queryDemoDoctorsCatalog({
      ...createDefaultDoctorFilters(),
      location: "Chattogram",
      sort: "fee_asc",
    });

    expect(res.meta.total).toBeGreaterThanOrEqual(4);
    for (const doctor of res.data) {
      expect(doctor.clinic.city).toBe("Chattogram");
    }

    for (let i = 1; i < res.data.length; i += 1) {
      expect(res.data[i - 1].consultationFee ?? 0).toBeLessThanOrEqual(
        res.data[i].consultationFee ?? 0
      );
    }
  });

  it("Scenario 04: Neurology + minFee 5000 + maxFee 1000 rejected by validation", () => {
    const check = validateFeeRangeInputs("5000", "1000");
    expect(check.valid).toBe(false);
    expect(check.error).toMatch(/cannot exceed/i);

    const parsed = parseDoctorFiltersFromSearchParams(
      new URLSearchParams("department=Neurology&minFee=5000&maxFee=1000")
    );
    expect(parsed.filters.department).toBe("Neurology");
    expect(parsed.filters.minFee).toBeUndefined();
    expect(parsed.filters.maxFee).toBeUndefined();
    expect(parsed.feeRangeWarning).toMatch(/cannot exceed/i);
  });

  it("Scenario 05: Multi-filter + page 2 URL round-trip preserves filters, sort, and page", () => {
    const applied = {
      ...createDefaultDoctorFilters(),
      mode: "Online" as const,
      maxFee: 2000,
      sort: "fee_desc" as const,
      page: 2,
      limit: 12,
    };

    const qs = serializeDoctorFiltersToQueryString(applied);
    const reloaded = parseDoctorFiltersFromSearchParams(
      new URLSearchParams(qs)
    );
    expect(reloaded.filters).toEqual(applied);

    const page1 = queryDemoDoctorsCatalog({ ...reloaded.filters, page: 1 });
    const page2 = queryDemoDoctorsCatalog(reloaded.filters);

    expect(page1.meta.total).toBe(page2.meta.total);
    expect(page2.meta.page).toBe(2);
    expect(page2.data.length).toBeGreaterThan(0);

    // Ensure stable sorting with zero duplicates across pages
    const page1Ids = new Set(page1.data.map((d) => d.id));
    for (const doc of page2.data) {
      expect(page1Ids.has(doc.id)).toBe(false);
    }
  });

  it("Scenario 07: Unmatched compound combination returns zero results cleanly", () => {
    const res = queryDemoDoctorsCatalog({
      ...createDefaultDoctorFilters(),
      department: "Cardiology",
      location: "Barishal",
      mode: "Online",
      maxFee: 400,
    });

    expect(res.data).toHaveLength(0);
    expect(res.meta.total).toBe(0);
    expect(res.meta.totalPages).toBe(0);
  });

  it("supports medical condition filtering, unrated doctors under default rating, and grouped suggestions", () => {
    const conditionRes = queryDemoDoctorsCatalog({
      ...createDefaultDoctorFilters(),
      condition: "Migraine",
    });
    expect(conditionRes.meta.total).toBeGreaterThanOrEqual(2);

    // Default (no minRating) includes unrated doctors (totalReviews === 0)
    const allRes = queryDemoDoctorsCatalog({
      ...createDefaultDoctorFilters(),
      limit: 48,
    });
    expect(allRes.data.some((d) => d.totalReviews === 0)).toBe(true);

    // With minRating=4.0, unrated doctors are excluded
    const ratedRes = queryDemoDoctorsCatalog({
      ...createDefaultDoctorFilters(),
      minRating: 4.0,
      limit: 48,
    });
    expect(ratedRes.data.every((d) => (d.averageRating ?? 0) >= 4.0)).toBe(true);
    expect(ratedRes.data.some((d) => d.totalReviews === 0)).toBe(false);

    // Suggestions for "Card"
    const suggestions = getDemoDoctorSuggestions("Card", 6);
    expect(suggestions.departments.some((d) => d.name === "Cardiology")).toBe(
      true
    );
    expect(suggestions.doctors.length).toBeGreaterThan(0);
  });
});

describe("Pagination tokens, result summary, and doctor display helpers", () => {
  it("computes accurate pagination tokens with ellipsis for large page counts", () => {
    expect(buildPaginationTokens(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(buildPaginationTokens(5, 12)).toEqual([
      1,
      "ellipsis-left",
      4,
      5,
      6,
      "ellipsis-right",
      12,
    ]);
    expect(buildPaginationTokens(1, 12)).toEqual([
      1,
      2,
      "ellipsis-right",
      12,
    ]);
  });

  it("formats singular, plural, and ranged result counts accurately", () => {
    expect(
      formatResultRangeSummary({ page: 1, limit: 12, total: 0, visibleCount: 0 })
    ).toBe("No specialists found");
    expect(
      formatResultRangeSummary({ page: 1, limit: 12, total: 1, visibleCount: 1 })
    ).toBe("1 specialist found");
    expect(
      formatResultRangeSummary({ page: 2, limit: 12, total: 36, visibleCount: 12 })
    ).toBe("Showing 13–24 of 36 specialists");
  });

  it("handles missing fees honestly without calling them free, and formats availability in Asia/Dhaka", () => {
    expect(formatDoctorFee(null)).toEqual({
      label: "Fee unavailable",
      isAvailable: false,
    });
    expect(formatDoctorFee(undefined)).toEqual({
      label: "Fee unavailable",
      isAvailable: false,
    });
    expect(formatDoctorFee(1200, true).label).toMatch(/^From .*1,200/);
    expect(formatDoctorExperience(1)).toBe("1 year of experience");
    expect(formatDoctorExperience(0)).toBe("Practicing specialist");

    const refDate = new Date("2026-12-24T10:00:00+06:00");
    expect(
      formatDoctorAvailability(
        { nextAvailableSlot: "2026-12-24T16:00:00+06:00", hasAvailableSlots: true },
        refDate
      ).label
    ).toBe("Available today");
    expect(
      formatDoctorAvailability(
        { nextAvailableSlot: "2026-12-25T10:00:00+06:00", hasAvailableSlots: true },
        refDate
      ).label
    ).toBe("Available tomorrow");
    expect(
      formatDoctorAvailability({ hasAvailableSlots: false }, refDate)
    ).toEqual({
      label: "No current appointments",
      tone: "muted",
      hasOpenSlots: false,
    });
    expect(formatDoctorAvailability({}, refDate)).toEqual({
      label: "Check availability",
      tone: "neutral",
      hasOpenSlots: true,
    });
  });
});
