import { PeriodType } from "@/models/Task";

// Time period configurations
export interface TimePeriod {
  name: PeriodType;
  startTime: string;
  endTime: string;
  timeRange: string;
}

export const TIME_PERIODS: TimePeriod[] = [
  {
    name: "Morning",
    startTime: "06:00",
    endTime: "11:59",
    timeRange: "6 am - 11:59 am",
  },
  {
    name: "Noon",
    startTime: "12:00",
    endTime: "14:59",
    timeRange: "12 pm - 2:59 pm",
  },
  {
    name: "Afternoon",
    startTime: "15:00",
    endTime: "17:59",
    timeRange: "3 pm - 5:59 pm",
  },
  {
    name: "Evening",
    startTime: "18:00",
    endTime: "18:59",
    timeRange: "6 pm - 6:59 pm",
  },
  {
    name: "Night",
    startTime: "19:00",
    endTime: "23:59",
    timeRange: "7 pm - 11:59 pm",
  },
  {
    name: "Midnight",
    startTime: "00:00",
    endTime: "05:59",
    timeRange: "12 am - 5:59 am",
  },
];

// Helper function to get period by name
export const getPeriodByName = (name: PeriodType): TimePeriod | undefined => {
  return TIME_PERIODS.find((period) => period.name === name);
};

// Bangladesh timezone - Asia/Dhaka (GMT+6)
export const TIMEZONE = "Asia/Dhaka";

// Get current date/time in Bangladesh timezone
export const getBangladeshTime = (): Date => {
  return new Date(new Date().toLocaleString("en-US", { timeZone: TIMEZONE }));
};

// Helper function to format date for Bangladesh timezone
export const formatDate = (date: Date): string => {
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: TIMEZONE,
  });
};

// Helper function to get month and year
export const getMonthYear = (date: Date): string => {
  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: TIMEZONE,
  });
};

// Convert 24-hour time to 12-hour format
export const format12Hour = (time24: string): string => {
  const [hours, minutes] = time24.split(":");
  const hour = parseInt(hours);
  const period = hour >= 12 ? "pm" : "am";
  const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${hour12}:${minutes} ${period}`;
};

// Format time range in 12-hour format
export const formatTimeRange = (timeFrom: string, timeTo: string): string => {
  return `${format12Hour(timeFrom)} - ${format12Hour(timeTo)}`;
};

// Format date as YYYY-MM-DD in Bangladesh timezone
export const formatDateForInput = (date: Date): string => {
  const year = date.toLocaleString("en-US", {
    year: "numeric",
    timeZone: TIMEZONE,
  });
  const month = date.toLocaleString("en-US", {
    month: "2-digit",
    timeZone: TIMEZONE,
  });
  const day = date.toLocaleString("en-US", {
    day: "2-digit",
    timeZone: TIMEZONE,
  });
  return `${year}-${month}-${day}`;
};
