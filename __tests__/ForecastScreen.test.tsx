import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

import ForecastScreen from "@/app/index";

import { forecast } from "@/__fixtures__/forecast";

const ok = (body: unknown) =>
  Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) } as Response);
const fetchMock = jest.fn<Promise<Response>, [string]>();

beforeEach(async () => {
  fetchMock.mockReset();
  global.fetch = fetchMock as unknown as typeof fetch;
  await AsyncStorage.clear();
});

const colorOf = (text: string, index = 0) =>
  StyleSheet.flatten(screen.getAllByText(text)[index].props.style).color;

describe("ForecastScreen", () => {
  it("shows a spinner, then the forecast table", async () => {
    fetchMock.mockReturnValue(ok(forecast));
    render(<ForecastScreen />);

    expect(screen.getByLabelText("Loading forecast")).toBeTruthy();
    expect(await screen.findByText("Drum Sticks")).toBeTruthy();
    expect(screen.getByText("Tour Poster")).toBeTruthy();
    expect(screen.getByText(/Last updated/)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith("https://merch-predictor.vercel.app/api/forecast");
  });

  it("shows the error and loads again on Try again", async () => {
    fetchMock.mockRejectedValueOnce(new Error("Network request failed"));
    fetchMock.mockReturnValueOnce(ok(forecast));
    render(<ForecastScreen />);

    expect(await screen.findByText(/Network request failed/)).toBeTruthy();
    fireEvent.press(screen.getByText("Try again"));
    expect(await screen.findByText("Drum Sticks")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("treats a malformed response as an error", async () => {
    fetchMock.mockReturnValue(ok({ rows: "nope" }));
    render(<ForecastScreen />);

    expect(await screen.findByText(/unexpected format/)).toBeTruthy();
  });

  it("colours upcoming cells by whether stock covers them", async () => {
    fetchMock.mockReturnValue(ok(forecast));
    render(<ForecastScreen />);
    await screen.findByText("Drum Sticks");

    const good = colorOf("6"); // Tour Poster at Houston: covered
    const bad = colorOf("12"); // Drum Sticks at Houston: runs out
    expect(good).toBe("#047857");
    expect(bad).toBe("#B91C1C");
    expect(colorOf("-8")).toBe(bad); // negative final stock
    expect(colorOf("9")).not.toBe(bad); // past show: units sold, not coloured
  });

  it("shows the cached forecast when the network is down", async () => {
    await AsyncStorage.setItem(
      "forecast:v1",
      JSON.stringify({ forecast, fetchedAt: "2026-12-04T18:00:00.000Z" })
    );
    fetchMock.mockRejectedValue(new Error("Network request failed"));
    render(<ForecastScreen />);

    expect(await screen.findByText("Drum Sticks")).toBeTruthy();
    expect(await screen.findByText(/Couldn't refresh/)).toBeTruthy();
    expect(screen.getByText(/Last updated/)).toBeTruthy();
  });
});
