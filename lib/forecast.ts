// The tour merch forecast, read from merch-predictor's GET /api/forecast.
// merch-predictor builds it from Square: sales recorded at past shows, and predictions
// for upcoming shows based on those sales and the venue capacities.

export type ForecastShow = {
  city: string;
  date: string; // YYYY-MM-DD
  capacity: number;
  upcoming: boolean;
};

export type ForecastRow = {
  id: string;
  name: string;
  price: number; // dollars
  stock: number; // current count in Square
  // One per show, in the same order as `shows`: units sold for past shows, predicted
  // units for upcoming ones, and whether the stock on hand covers them.
  cells: { units: number; covered: boolean }[];
  finalStock: number;
  predictedRevenue: number;
  missedRevenue: number;
};

export type Forecast = {
  today: string;
  timeZone: string;
  unassignedOrders: number;
  shows: ForecastShow[];
  rows: ForecastRow[];
  predictedRevenue: number;
  missedRevenue: number;
};

// The public merch-predictor demo. Set EXPO_PUBLIC_MERCH_API_URL to use another
// deployment, or http://localhost:3000 for a local one.
export const MERCH_API_URL = (
  process.env.EXPO_PUBLIC_MERCH_API_URL || "https://merch-predictor.vercel.app"
).replace(/\/+$/, "");

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);
const isString = (value: unknown): value is string => typeof value === "string";
const isBoolean = (value: unknown): value is boolean => typeof value === "boolean";

const isShow = (value: unknown): value is ForecastShow =>
  isObject(value) &&
  isString(value.city) &&
  isString(value.date) &&
  isNumber(value.capacity) &&
  isBoolean(value.upcoming);

const isCell = (value: unknown) =>
  isObject(value) && isNumber(value.units) && isBoolean(value.covered);

const isRow = (value: unknown, showCount: number): value is ForecastRow =>
  isObject(value) &&
  isString(value.id) &&
  isString(value.name) &&
  isNumber(value.price) &&
  isNumber(value.stock) &&
  Array.isArray(value.cells) &&
  value.cells.length === showCount &&
  value.cells.every(isCell) &&
  isNumber(value.finalStock) &&
  isNumber(value.predictedRevenue) &&
  isNumber(value.missedRevenue);

// Checks that a response really is a forecast before the screen renders it, so a changed
// or broken API shows an error instead of crashing the table. Every row needs one cell
// per show, because the table indexes cells by show.
export function parseForecast(value: unknown): Forecast {
  if (
    !isObject(value) ||
    !isString(value.today) ||
    !isString(value.timeZone) ||
    !isNumber(value.unassignedOrders) ||
    !isNumber(value.predictedRevenue) ||
    !isNumber(value.missedRevenue) ||
    !Array.isArray(value.shows) ||
    !value.shows.every(isShow) ||
    !Array.isArray(value.rows)
  ) {
    throw new Error("merch-predictor sent a forecast in an unexpected format");
  }
  const showCount = value.shows.length;
  if (!value.rows.every((row) => isRow(row, showCount))) {
    throw new Error("merch-predictor sent a forecast in an unexpected format");
  }
  return value as Forecast;
}

export async function fetchForecast(): Promise<Forecast> {
  const response = await fetch(`${MERCH_API_URL}/api/forecast`);
  if (!response.ok) {
    throw new Error(`merch-predictor returned ${response.status}`);
  }
  return parseForecast(await response.json());
}

export const money = (amount: number) =>
  `$${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
