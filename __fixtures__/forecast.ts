import type { Forecast } from "@/lib/forecast";

// One past show and one upcoming one. Drum Sticks run out before the upcoming show.
export const forecast: Forecast = {
  today: "2026-12-05",
  timeZone: "America/New_York",
  unassignedOrders: 0,
  shows: [
    { city: "Boston", date: "2026-11-01", capacity: 700, upcoming: false },
    { city: "Houston", date: "2026-12-14", capacity: 600, upcoming: true },
  ],
  rows: [
    {
      id: "poster",
      name: "Tour Poster",
      price: 20,
      stock: 120,
      cells: [
        { units: 7, covered: true },
        { units: 6, covered: true },
      ],
      finalStock: 114,
      predictedRevenue: 120,
      missedRevenue: 0,
    },
    {
      id: "sticks",
      name: "Drum Sticks",
      price: 30,
      stock: 4,
      cells: [
        { units: 9, covered: true },
        { units: 12, covered: false },
      ],
      finalStock: -8,
      predictedRevenue: 120,
      missedRevenue: 240,
    },
  ],
  predictedRevenue: 240,
  missedRevenue: 240,
};
