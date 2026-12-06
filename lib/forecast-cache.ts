import AsyncStorage from "@react-native-async-storage/async-storage";

import { parseForecast, type Forecast } from "@/lib/forecast";

// The last forecast that loaded, so the app still has something to show offline.
export type CachedForecast = { forecast: Forecast; fetchedAt: string }; // ISO timestamp

const KEY = "forecast:v1";

export async function loadCachedForecast(): Promise<CachedForecast | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const { forecast, fetchedAt } = JSON.parse(raw);
    if (typeof fetchedAt !== "string") return null;
    return { forecast: parseForecast(forecast), fetchedAt };
  } catch {
    // A corrupt or outdated cache is the same as no cache.
    return null;
  }
}

export async function saveCachedForecast(cached: CachedForecast): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(cached));
  } catch (err) {
    console.warn("Couldn't cache the forecast:", err);
  }
}
