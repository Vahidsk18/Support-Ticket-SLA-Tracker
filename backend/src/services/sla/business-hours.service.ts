import { prisma } from "../../lib/prisma.js";

const WORK_START_HOUR = 9;
const WORK_END_HOUR = 18;

const MINUTES_PER_WORK_DAY =
  (WORK_END_HOUR - WORK_START_HOUR) * 60;

const isWeekend = (date: Date): boolean => {
  const day = date.getDay();

  return day === 0 || day === 6;
};

const isHoliday = async (date: Date): Promise<boolean> => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const holiday = await prisma.holiday.findFirst({
    where: {
      date: {
        gte: startOfDay,
        lte: endOfDay,
      },
    },
  });

  return holiday !== null;
};

const isBusinessDay = async (date: Date): Promise<boolean> => {
  if (isWeekend(date)) {
    return false;
  }

  if (await isHoliday(date)) {
    return false;
  }

  return true;
};

const moveToNextBusinessDay = async (
  date: Date
): Promise<Date> => {
  const result = new Date(date);

  while (!(await isBusinessDay(result))) {
    result.setDate(result.getDate() + 1);
    result.setHours(WORK_START_HOUR, 0, 0, 0);
  }

  return result;
};

export const addBusinessMinutes = async (
  startDate: Date,
  minutes: number
): Promise<Date> => {
  if (!(startDate instanceof Date) || isNaN(startDate.getTime())) {
    throw new Error("Invalid start date");
  }

  if (!Number.isFinite(minutes) || minutes < 0) {
    throw new Error(`Invalid business minutes: ${minutes}`);
  }

  let current = new Date(startDate);
  let remainingMinutes = minutes;

  current = await moveToNextBusinessDay(current);

  /*
   * Before working hours
   */
  if (current.getHours() < WORK_START_HOUR) {
    current.setHours(WORK_START_HOUR, 0, 0, 0);
  }

  /*
   * At or after working hours
   */
  if (
    current.getHours() >= WORK_END_HOUR ||
    (
      current.getHours() === WORK_END_HOUR - 1 &&
      current.getMinutes() > 59
    )
  ) {
    current.setDate(current.getDate() + 1);
    current.setHours(WORK_START_HOUR, 0, 0, 0);

    current = await moveToNextBusinessDay(current);
  }

  while (remainingMinutes > 0) {
    const endOfWorkDay = new Date(current);

    endOfWorkDay.setHours(
      WORK_END_HOUR,
      0,
      0,
      0
    );

    const availableMinutes =
      (endOfWorkDay.getTime() - current.getTime()) /
      (60 * 1000);

    /*
     * Safety check.
     */
    if (availableMinutes <= 0) {
      current.setDate(current.getDate() + 1);
      current.setHours(
        WORK_START_HOUR,
        0,
        0,
        0
      );

      current = await moveToNextBusinessDay(current);

      continue;
    }

    /*
     * SLA finishes during the current workday.
     */
    if (remainingMinutes <= availableMinutes) {
      current = new Date(
        current.getTime() +
          remainingMinutes * 60 * 1000
      );

      remainingMinutes = 0;

      break;
    }

    /*
     * Consume the rest of today's working hours.
     */
    remainingMinutes -= availableMinutes;

    /*
     * Move to the next working day.
     */
    current.setDate(current.getDate() + 1);

    current.setHours(
      WORK_START_HOUR,
      0,
      0,
      0
    );

    current = await moveToNextBusinessDay(current);
  }

  if (isNaN(current.getTime())) {
    throw new Error("SLA calculation produced an invalid date");
  }

  return current;
};