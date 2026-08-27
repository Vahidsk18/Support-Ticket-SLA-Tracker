import type { TicketPriority } from "../../generated/prisma/client.js";
import { SLA_RULES } from "./sla.rules.js";
import { addBusinessMinutes } from "./business-hours.service.js";

export type SlaState =
    | "ON_TRACK"
    | "AT_RISK"
    | "BREACHED";

export interface SlaCalculationInput {
    priority: TicketPriority;
    createdAt: Date;
    firstResponseAt: Date | null;
    resolvedAt: Date | null;
}

export interface SlaCalculationResult {
    firstResponseDueAt: Date;
    resolutionDueAt: Date;

    firstResponseBreached: boolean;
    resolutionBreached: boolean;

    firstResponseState: SlaState;
    resolutionState: SlaState;

    firstResponseRemainingBusinessMinutes: number;
    resolutionRemainingBusinessMinutes: number;
}

/*
 * AT_RISK threshold.
 *
 * When less than 20% of the original SLA time remains,
 * the SLA becomes AT_RISK.
 */
const AT_RISK_PERCENTAGE = 0.2;

/* ---------------------------------------------------------
   Date validation
--------------------------------------------------------- */

const isValidDate = (date: Date): boolean => {
    return (
        date instanceof Date &&
        !Number.isNaN(date.getTime())
    );
};

/* ---------------------------------------------------------
   Business-day helpers
--------------------------------------------------------- */

const WORK_START_HOUR = 9;
const WORK_END_HOUR = 18;

const isWeekend = (date: Date): boolean => {
    const day = date.getDay();

    return day === 0 || day === 6;
};

/*
 * We import prisma here only for holiday checking.
 */

import { prisma } from "../../lib/prisma.js";

const isHoliday = async (
    date: Date
): Promise<boolean> => {

    const startOfDay = new Date(date);

    startOfDay.setHours(
        0,
        0,
        0,
        0
    );

    const endOfDay = new Date(date);

    endOfDay.setHours(
        23,
        59,
        59,
        999
    );

    const holiday =
        await prisma.holiday.findFirst({
            where: {
                date: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            }
        });

    return holiday !== null;
};

/* ---------------------------------------------------------
   Move to next business day
--------------------------------------------------------- */

const moveToNextBusinessDay = async (
    date: Date
): Promise<Date> => {

    const result = new Date(date);

    while (
        isWeekend(result) ||
        await isHoliday(result)
    ) {
        result.setDate(
            result.getDate() + 1
        );

        result.setHours(
            WORK_START_HOUR,
            0,
            0,
            0
        );
    }

    return result;
};

/* ---------------------------------------------------------
   Normalize business time
--------------------------------------------------------- */

const normalizeBusinessDate = async (
    date: Date
): Promise<Date> => {

    let result = new Date(date);

    result =
        await moveToNextBusinessDay(result);

    if (
        result.getHours() < WORK_START_HOUR
    ) {
        result.setHours(
            WORK_START_HOUR,
            0,
            0,
            0
        );

        return result;
    }

    if (
        result.getHours() >= WORK_END_HOUR
    ) {
        result.setDate(
            result.getDate() + 1
        );

        result.setHours(
            WORK_START_HOUR,
            0,
            0,
            0
        );

        result =
            await moveToNextBusinessDay(result);
    }

    return result;
};

/* ---------------------------------------------------------
   Add business minutes
--------------------------------------------------------- */

const addBusinessMinutesInternal = async (
    startDate: Date,
    minutes: number
): Promise<Date> => {

    let current =
        await normalizeBusinessDate(startDate);

    let remainingMinutes = minutes;

    while (remainingMinutes > 0) {

        const endOfWorkDay =
            new Date(current);

        endOfWorkDay.setHours(
            WORK_END_HOUR,
            0,
            0,
            0
        );

        const availableMinutes =
            (
                endOfWorkDay.getTime() -
                current.getTime()
            ) /
            (60 * 1000);

        if (
            remainingMinutes <=
            availableMinutes
        ) {
            return new Date(
                current.getTime() +
                remainingMinutes * 60 * 1000
            );
        }

        remainingMinutes -=
            availableMinutes;

        current.setDate(
            current.getDate() + 1
        );

        current.setHours(
            WORK_START_HOUR,
            0,
            0,
            0
        );

        current =
            await moveToNextBusinessDay(
                current
            );
    }

    return current;
};

/* ---------------------------------------------------------
   Calculate business minutes remaining
--------------------------------------------------------- */

const getBusinessMinutesRemaining = async (
    fromDate: Date,
    dueDate: Date
): Promise<number> => {

    if (fromDate >= dueDate) {
        return 0;
    }

    let current =
        await normalizeBusinessDate(fromDate);

    let remainingMinutes = 0;

    while (current < dueDate) {

        const endOfWorkDay =
            new Date(current);

        endOfWorkDay.setHours(
            WORK_END_HOUR,
            0,
            0,
            0
        );

        const end =
            dueDate < endOfWorkDay
                ? dueDate
                : endOfWorkDay;

        if (end > current) {

            remainingMinutes +=
                (
                    end.getTime() -
                    current.getTime()
                ) /
                (60 * 1000);
        }

        if (end >= dueDate) {
            break;
        }

        current.setDate(
            current.getDate() + 1
        );

        current.setHours(
            WORK_START_HOUR,
            0,
            0,
            0
        );

        current =
            await moveToNextBusinessDay(
                current
            );
    }

    return Math.max(
        0,
        Math.floor(remainingMinutes)
    );
};

/* ---------------------------------------------------------
   Calculate SLA state
--------------------------------------------------------- */

const calculateSlaState = (
    remainingMinutes: number,
    totalMinutes: number,
    completed: boolean
): SlaState => {

    /*
     * Once completed, the SLA is frozen.
     * A completed SLA is not considered breached merely
     * because the current time is after the original due time.
     */

    if (completed) {
        return "ON_TRACK";
    }

    if (remainingMinutes <= 0) {
        return "BREACHED";
    }

    const riskThreshold =
        totalMinutes *
        AT_RISK_PERCENTAGE;

    if (
        remainingMinutes <=
        riskThreshold
    ) {
        return "AT_RISK";
    }

    return "ON_TRACK";
};

/* ---------------------------------------------------------
   Main SLA calculation
--------------------------------------------------------- */

export const calculateSla = async (
    input: SlaCalculationInput
): Promise<SlaCalculationResult> => {

    if (!isValidDate(input.createdAt)) {
        throw new Error(
            "Invalid ticket createdAt"
        );
    }

    const rule =
        SLA_RULES[input.priority];

    if (!rule) {
        throw new Error(
            `No SLA rule configured for priority ${input.priority}`
        );
    }

    /*
     * Calculate the original SLA deadlines.
     */

    const firstResponseDueAt =
        await addBusinessMinutesInternal(
            input.createdAt,
            rule.firstResponseMinutes
        );

    const resolutionDueAt =
        await addBusinessMinutesInternal(
            input.createdAt,
            rule.resolutionMinutes
        );

    /*
     * Current time.
     */

    const now = new Date();

    /*
     * First response.
     */

    const firstResponseCompleted =
        input.firstResponseAt !== null;

    const firstResponseRemainingBusinessMinutes =
        firstResponseCompleted
            ? 0
            : await getBusinessMinutesRemaining(
                now,
                firstResponseDueAt
            );

    const firstResponseBreached =
        !firstResponseCompleted &&
        now > firstResponseDueAt;

    const firstResponseState =
        calculateSlaState(
            firstResponseRemainingBusinessMinutes,
            rule.firstResponseMinutes,
            firstResponseCompleted
        );

    /*
     * Resolution.
     */

    const resolutionCompleted =
        input.resolvedAt !== null;

    const resolutionRemainingBusinessMinutes =
        resolutionCompleted
            ? 0
            : await getBusinessMinutesRemaining(
                now,
                resolutionDueAt
            );

    const resolutionBreached =
        !resolutionCompleted &&
        now > resolutionDueAt;

    const resolutionState =
        calculateSlaState(
            resolutionRemainingBusinessMinutes,
            rule.resolutionMinutes,
            resolutionCompleted
        );

    return {
        firstResponseDueAt,
        resolutionDueAt,

        firstResponseBreached,
        resolutionBreached,

        firstResponseState,
        resolutionState,

        firstResponseRemainingBusinessMinutes,
        resolutionRemainingBusinessMinutes
    };
};