import { parseForecast } from "@/lib/forecast";

import { forecast } from "@/__fixtures__/forecast";

describe("parseForecast", () => {
  it("accepts a well-formed forecast", () => {
    expect(parseForecast(JSON.parse(JSON.stringify(forecast)))).toEqual(forecast);
  });

  it.each([
    ["null", null],
    ["an HTML error page", "<html>"],
    ["a row missing a cell", { ...forecast, rows: [{ ...forecast.rows[0], cells: [] }] }],
    [
      "units sent as strings",
      {
        ...forecast,
        rows: [
          {
            ...forecast.rows[0],
            cells: forecast.rows[0].cells.map((c) => ({ ...c, units: String(c.units) })),
          },
        ],
      },
    ],
  ])("rejects %s", (_label, value) => {
    expect(() => parseForecast(value)).toThrow("unexpected format");
  });
});
