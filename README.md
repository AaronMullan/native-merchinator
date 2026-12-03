# Native Merchinator

A React Native (Expo) app for checking a band's merch sales at each stop of a tour from your phone, and sharing the numbers as an image.

![Per-city merchandise sales table: one row per item with stock and units sold at each tour stop, columns showing city, date and venue capacity, plus a share button](docs/screenshots/sales-table.png)

<sub>Screenshot from the Expo web build at tablet width; on a phone the city columns scroll horizontally.</sub>

This is the mobile half of a pair of companion projects. The Next.js web dashboard, with sales forecasting and Square catalog management, is [merch-predictor](https://github.com/AaronMullan/merch-predictor).

## Features

- **Per-city sales table.** One row per merch item, showing current stock and units sold at each tour stop. Columns are sorted by show date, and each header shows the city, date and venue capacity.
- **Share as image.** A share button captures the table as a PNG and opens the native share sheet.
- **Light and dark mode.** Table rows and text follow the system color scheme.
- **Runs on iOS, Android and web** through Expo.

## Technical highlights

- **Screenshot-to-share pipeline.** `react-native-view-shot`'s `captureRef` renders the table view to a PNG, and `expo-sharing` hands the file to the OS share sheet (`app/(tabs)/test.tsx`).
- **Configurable table component.** `components/Table.tsx` takes a list of column definitions (key, width, optional `renderHeader` function) plus row data, so the same component renders any tabular data with custom headers.
- **Theme-aware styling.** Alternating row colors are picked from `useColorScheme()` with light and dark palettes chosen for contrast.
- **Frozen-column table (in progress).** `components/StickyTable.tsx` keeps the item column fixed while city columns scroll horizontally, syncing vertical scroll between the two panes and measuring row heights with `onLayout` so they stay aligned. It is not used by a screen yet.
- **File-based routing.** Screens live under `app/` and use Expo Router with a bottom tab navigator and typed routes.

## Tech stack

- React Native 0.79, React 19, TypeScript
- Expo SDK 53, Expo Router
- react-native-view-shot, expo-sharing
- react-native-reanimated, react-native-gesture-handler
- ESLint (`eslint-config-expo`)

## Status

Early stage. The sales table is the only custom screen; the Home and Explore tabs are still the Expo starter screens. The app reads sample tour data from `data/merchandise.ts` and does not yet connect to Square. `data/square/` holds example catalog and customer seed files (fake data) in Square API format that the app does not use yet.

## Running locally

Requires Node.js 18+ and npm. No environment variables are needed.

```bash
git clone https://github.com/AaronMullan/native-merchinator.git
cd native-merchinator
npm install
npx expo start
```

From the Expo CLI, press `i` for the iOS simulator, `a` for an Android emulator, `w` for the web, or scan the QR code with [Expo Go](https://expo.dev/go) on a device. The sales table is on the **Test** tab.

Lint with `npm run lint`.
