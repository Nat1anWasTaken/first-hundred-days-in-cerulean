/** Days since 1 September 2026, with the time of day as a fraction, for positions on a time axis */
const MONTH_START: Record<number, number> = { 9: 0, 10: 30, 11: 61, 12: 91 }

export const day = (month: number, date: number, hour = 0) => MONTH_START[month] + date - 1 + hour / 24
