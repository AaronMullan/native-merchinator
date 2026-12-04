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

export async function fetchForecast(): Promise<Forecast> {
  const response = await fetch(`${MERCH_API_URL}/api/forecast`);
  if (!response.ok) {
    throw new Error(`merch-predictor returned ${response.status}`);
  }
  return response.json();
}

export const money = (amount: number) =>
  `$${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
