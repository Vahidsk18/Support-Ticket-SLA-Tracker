import {
    describe,
    expect,
    it,
    beforeEach,
    afterEach,
    vi
} from "vitest";

import { calculateSla } from "./sla.service.js";
import { addBusinessMinutes } from "./business-hours.service.js";
import { prisma } from "../../lib/prisma.js";


describe("SLA Service", () => {

    beforeEach(async () => {
        vi.useFakeTimers();

        await prisma.holiday.deleteMany();
    });


    afterEach(async () => {
        await prisma.holiday.deleteMany();

        vi.useRealTimers();
    });


    /* =====================================================
       HIGH PRIORITY
    ===================================================== */

    it("should calculate HIGH priority SLA correctly", async () => {

        vi.setSystemTime(
            new Date("2026-08-26T10:00:00")
        );

        const createdAt =
            new Date("2026-08-26T09:00:00");

        const result =
            await calculateSla({
                priority: "HIGH",
                createdAt,
                firstResponseAt: null,
                resolvedAt: null
            });

        expect(
            result.firstResponseDueAt
        ).toEqual(
            new Date("2026-08-26T11:00:00")
        );

        expect(
            result.resolutionDueAt
        ).toEqual(
            new Date("2026-08-26T17:00:00")
        );

        expect(
            result.firstResponseBreached
        ).toBe(false);

        expect(
            result.resolutionBreached
        ).toBe(false);
    });


    /* =====================================================
       MEDIUM PRIORITY
    ===================================================== */

    it("should calculate MEDIUM priority SLA correctly", async () => {

        vi.setSystemTime(
            new Date("2026-08-26T10:00:00")
        );

        const createdAt =
            new Date("2026-08-26T10:30:00");

        const result =
            await calculateSla({
                priority: "MEDIUM",
                createdAt,
                firstResponseAt: null,
                resolvedAt: null
            });

        expect(
            result.firstResponseDueAt
        ).toEqual(
            new Date("2026-08-26T14:30:00")
        );

        /*
         * 24 business hours:
         *
         * Aug 26:
         * 10:30 → 18:00 = 7.5 hours
         *
         * Aug 27:
         * 9:00 → 18:00 = 9 hours
         *
         * Aug 28:
         * remaining 7.5 hours
         *
         * Result = 16:30 Aug 28
         */

        expect(
            result.resolutionDueAt
        ).toEqual(
            new Date("2026-08-28T16:30:00")
        );

        expect(
            result.firstResponseBreached
        ).toBe(false);

        expect(
            result.resolutionBreached
        ).toBe(false);
    });


    /* =====================================================
       BEFORE BUSINESS HOURS
    ===================================================== */

    it("should start SLA at 9 AM when ticket is created before business hours", async () => {

        const createdAt =
            new Date("2026-08-26T07:00:00");

        const result =
            await addBusinessMinutes(
                createdAt,
                60
            );

        expect(result).toEqual(
            new Date("2026-08-26T10:00:00")
        );
    });


    /* =====================================================
       AFTER BUSINESS HOURS
    ===================================================== */

    it("should move SLA calculation to the next business day", async () => {

        const createdAt =
            new Date("2026-08-26T18:30:00");

        const result =
            await addBusinessMinutes(
                createdAt,
                60
            );

        expect(result).toEqual(
            new Date("2026-08-27T10:00:00")
        );
    });


    /* =====================================================
       WEEKEND
    ===================================================== */

    it("should skip Saturday and Sunday", async () => {

        /*
         * Friday 17:00
         * + 2 business hours
         *
         * Friday:
         * 17:00 → 18:00 = 1 hour
         *
         * Monday:
         * 09:00 → 10:00 = 1 hour
         */

        const createdAt =
            new Date("2026-08-28T17:00:00");

        const result =
            await addBusinessMinutes(
                createdAt,
                120
            );

        expect(result).toEqual(
            new Date("2026-08-31T10:00:00")
        );
    });


    /* =====================================================
       HOLIDAY
    ===================================================== */

    it("should skip holidays", async () => {

        const holidayDate =
            new Date("2026-08-27T00:00:00");

        await prisma.holiday.create({
            data: {
                date: holidayDate,
                name: "Test Holiday"
            }
        });

        /*
         * Wednesday Aug 26 at 17:00
         * + 2 business hours
         *
         * Aug 26:
         * 17:00 → 18:00 = 1 hour
         *
         * Aug 27:
         * HOLIDAY → skip
         *
         * Aug 28:
         * 09:00 → 10:00 = 1 hour
         */

        const createdAt =
            new Date("2026-08-26T17:00:00");

        const result =
            await addBusinessMinutes(
                createdAt,
                120
            );

        expect(result).toEqual(
            new Date("2026-08-28T10:00:00")
        );
    });


    /* =====================================================
       FIRST RESPONSE EXISTS
    ===================================================== */

    it("should not mark first response as breached when response exists", async () => {

        vi.setSystemTime(
            new Date("2026-08-26T20:00:00")
        );

        const createdAt =
            new Date("2026-08-26T09:00:00");

        const firstResponseAt =
            new Date("2026-08-26T10:00:00");

        const result =
            await calculateSla({
                priority: "HIGH",
                createdAt,
                firstResponseAt,
                resolvedAt: null
            });

        expect(
            result.firstResponseBreached
        ).toBe(false);
    });


    /* =====================================================
       RESOLUTION EXISTS
    ===================================================== */

    it("should not mark resolution as breached when ticket is resolved", async () => {

        vi.setSystemTime(
            new Date("2026-08-27T20:00:00")
        );

        const createdAt =
            new Date("2026-08-26T09:00:00");

        const resolvedAt =
            new Date("2026-08-26T17:00:00");

        const result =
            await calculateSla({
                priority: "HIGH",
                createdAt,
                firstResponseAt: null,
                resolvedAt
            });

        expect(
            result.resolutionBreached
        ).toBe(false);
    });


    /* =====================================================
       INVALID DATE
    ===================================================== */

    it("should reject an invalid createdAt date", async () => {

        const invalidDate =
            new Date("invalid");

        await expect(
            calculateSla({
                priority: "HIGH",
                createdAt: invalidDate,
                firstResponseAt: null,
                resolvedAt: null
            })
        ).rejects.toThrow(
            "Invalid ticket createdAt"
        );
    });

});