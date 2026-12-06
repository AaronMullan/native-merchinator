import { IconSymbol } from "@/components/ui/IconSymbol";
import * as Sharing from "expo-sharing";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { captureRef } from "react-native-view-shot";

import { Column, Table } from "@/components/Table";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useColorScheme } from "@/hooks/useColorScheme";
import { fetchForecast, money, type Forecast, type ForecastRow } from "@/lib/forecast";
import { loadCachedForecast, saveCachedForecast } from "@/lib/forecast-cache";
import { abbreviateCityName } from "@/utils/abbreviateCityName";

// Sharing captures the table as an image and opens the system share sheet. Neither
// react-native-view-shot nor expo-sharing can do that in a browser, so the web build
// doesn't offer it.
const canShare = Platform.OS !== "web";

// Upcoming-show predictions are green when stock covers them and red when it runs out.
const palette = {
  light: { good: "#047857", bad: "#B91C1C", muted: "#6B7280" },
  dark: { good: "#34D399", bad: "#F87171", muted: "#9CA3AF" },
};

export default function ForecastScreen() {
  const tableRef = useRef<View>(null);
  const colors = palette[useColorScheme() ?? "light"];
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const hasLiveData = useRef(false);

  const load = useCallback(async () => {
    try {
      const fresh = await fetchForecast();
      const now = new Date().toISOString();
      hasLiveData.current = true;
      setForecast(fresh);
      setFetchedAt(now);
      setError(null);
      saveCachedForecast({ forecast: fresh, fetchedAt: now });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load the forecast");
    }
  }, []);

  useEffect(() => {
    // Show the last forecast straight away, then replace it with a live one.
    loadCachedForecast().then((cached) => {
      if (cached && !hasLiveData.current) {
        setForecast(cached.forecast);
        setFetchedAt(cached.fetchedAt);
      }
    });
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleShare = async () => {
    try {
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert("Can't share", "Sharing isn't available on this device.");
        return;
      }
      if (tableRef.current) {
        const uri = await captureRef(tableRef, { format: "png", quality: 1 });
        await Sharing.shareAsync(uri, { mimeType: "image/png" });
      }
    } catch (err) {
      console.error("Error sharing table image:", err);
      Alert.alert(
        "Couldn't share the table",
        err instanceof Error ? err.message : "Something went wrong."
      );
    }
  };

  if (!forecast) {
    return (
      <SafeAreaView style={[styles.safeArea, styles.centered]}>
        {error ? (
          <ThemedView style={styles.centered}>
            <ThemedText>Couldn&apos;t load the forecast: {error}</ThemedText>
            <Pressable onPress={load} accessibilityRole="button">
              <ThemedText type="link">Try again</ThemedText>
            </Pressable>
          </ThemedView>
        ) : (
          <ActivityIndicator accessibilityLabel="Loading forecast" />
        )}
      </SafeAreaView>
    );
  }

  const muted = { fontSize: 12, color: colors.muted };

  const columns: Column<ForecastRow>[] = [
    {
      key: "name",
      title: "Item",
      width: 180,
      renderHeader: () => <ThemedText type="defaultSemiBold">Item</ThemedText>,
      renderCell: (row) => <ThemedText>{row.name}</ThemedText>,
    },
    {
      key: "stock",
      title: "Stock",
      width: 80,
      renderHeader: () => <ThemedText type="defaultSemiBold">Stock</ThemedText>,
      renderCell: (row) => <ThemedText>{row.stock}</ThemedText>,
    },
    ...forecast.shows.map((show, index) => ({
      key: show.date,
      title: show.city,
      width: 110,
      renderHeader: () => (
        <ThemedText style={{ textAlign: "center" }}>
          <ThemedText type="defaultSemiBold">
            {abbreviateCityName(show.city)}
          </ThemedText>
          {"\n"}
          <ThemedText style={muted}>{show.date}</ThemedText>
          {"\n"}
          <ThemedText style={muted}>Cap: {show.capacity}</ThemedText>
          {show.upcoming && (
            <>
              {"\n"}
              <ThemedText style={[muted, { color: colors.good }]}>
                Predicted
              </ThemedText>
            </>
          )}
        </ThemedText>
      ),
      renderCell: (row: ForecastRow) => {
        const cell = row.cells[index];
        if (!show.upcoming) {
          return <ThemedText>{cell.units}</ThemedText>;
        }
        return (
          <ThemedText
            type="defaultSemiBold"
            style={{ color: cell.covered ? colors.good : colors.bad }}
          >
            {cell.units}
          </ThemedText>
        );
      },
    })),
    {
      key: "finalStock",
      title: "Final stock",
      width: 100,
      renderHeader: () => (
        <ThemedText type="defaultSemiBold">Final stock</ThemedText>
      ),
      renderCell: (row: ForecastRow) => (
        <ThemedText
          type="defaultSemiBold"
          style={{ color: row.finalStock < 0 ? colors.bad : colors.good }}
        >
          {row.finalStock}
        </ThemedText>
      ),
    },
    {
      key: "missedRevenue",
      title: "Missed",
      width: 100,
      renderHeader: () => <ThemedText type="defaultSemiBold">Missed</ThemedText>,
      renderCell: (row: ForecastRow) => (
        <ThemedText style={row.missedRevenue > 0 ? { color: colors.bad } : undefined}>
          {money(row.missedRevenue)}
        </ThemedText>
      ),
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <ThemedView style={styles.container}>
          <ThemedText type="title">Tour Merch Forecast</ThemedText>
          <ThemedText style={muted}>
            Live from a Square sandbox via merch-predictor · today is {forecast.today}.
            Past shows show units sold; upcoming shows are predicted from them.
          </ThemedText>
          {fetchedAt && (
            <ThemedText style={muted}>Last updated {formatTime(fetchedAt)}</ThemedText>
          )}
          {error && (
            <ThemedText style={{ color: colors.bad }}>
              Couldn&apos;t refresh, so this is the last forecast that loaded: {error}
            </ThemedText>
          )}
          <ScrollView
            horizontal
            style={{ flexGrow: 0 }}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ alignItems: "flex-start" }}
          >
            <View
              ref={tableRef}
              collapsable={false}
              style={{ alignSelf: "flex-start", width: "auto" }}
            >
              <Table columns={columns} data={forecast.rows} />
            </View>
          </ScrollView>
          <View style={styles.footerRow}>
            <ThemedText>
              Predicted revenue{" "}
              <ThemedText type="defaultSemiBold">
                {money(forecast.predictedRevenue)}
              </ThemedText>
              {forecast.missedRevenue > 0 && (
                <>
                  {" · "}missed to stock-outs{" "}
                  <ThemedText type="defaultSemiBold" style={{ color: colors.bad }}>
                    {money(forecast.missedRevenue)}
                  </ThemedText>
                </>
              )}
            </ThemedText>
            {canShare && (
              <Pressable
                onPress={handleShare}
                accessibilityRole="button"
                accessibilityLabel="Share table as an image"
              >
                <IconSymbol name="square.and.arrow.up" size={32} color="#0a7ea4" />
              </Pressable>
            )}
          </View>
        </ThemedView>
      </ScrollView>
    </SafeAreaView>
  );
}

const formatTime = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  centered: {
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 16,
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    padding: 16,
    gap: 16,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap",
  },
});
